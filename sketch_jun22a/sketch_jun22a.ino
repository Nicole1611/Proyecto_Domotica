#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
//  WIFI 
const char* ssid = "CNT_VALLADOLID_2.4G";
const char* password = "2250131022";

//  SERVER 
String server = "http://192.168.1.61:3000/esp32";
String serverModo = "http://192.168.1.61:3000/modo";

//  PINES 
#define PIR1 4
#define PIR2 5
#define LDR 34

#define LED1 18
#define LED2 16
#define LED3 19
#define LED4 17

// VARIABLES 
unsigned long t1 = 0;
unsigned long t2 = 0;

bool e1 = false;
bool e2 = false;

unsigned long lastModo = 0;
int modo = 0;
unsigned long lastSend = 0;

// SETUP 
void setup() {
  Serial.begin(115200);

  WiFi.begin(ssid, password);

  Serial.print("Conectando WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi conectado!");
  Serial.print("IP ESP32: ");
  Serial.println(WiFi.localIP());

  pinMode(PIR1, INPUT);
  pinMode(PIR2, INPUT);
  pinMode(LDR, INPUT);

  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
  pinMode(LED3, OUTPUT);
  pinMode(LED4, OUTPUT);
}

// OBTENER MODO
int getModo() {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;
    http.begin(serverModo);

    int code = http.GET();

    if (code > 0) {

      String payload = http.getString();

      StaticJsonDocument<200> doc;
      DeserializationError error = deserializeJson(doc, payload);

      if (error) return 0;

      return doc["Modo"];
    }

    http.end();
  }

  return 0;
}

// ENVIAR DATOS
void enviarDatos(String idSensor, float valor, String tipo) {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;
    http.begin(server);
    http.addHeader("Content-Type", "application/json");

    String json =
      "{"
      "\"IdSensor\":\"" + idSensor + "\","
      "\"Valor\":" + String(valor) + ","
      "\"TipoDato\":\"" + tipo + "\""
      "}";

    int code = http.POST(json);

    Serial.print("HTTP Code: ");
    Serial.println(code);

    http.end();
  }
}

//LEER LUCES
void leerLuces() {

  if (WiFi.status() == WL_CONNECTED) {

    HTTPClient http;
    http.begin("http://192.168.1.61:3000/luces");

    int code = http.GET();

    if (code > 0) {

      String payload = http.getString();

      StaticJsonDocument<1024> doc;
      DeserializationError error = deserializeJson(doc, payload);

      if (error) {
        Serial.println("Error JSON");
        return;
      }

      for (JsonObject luz : doc.as<JsonArray>()) {

        String id = luz["IdLuz"];
        int estado = luz["Estado"];

        if (id == "L001") digitalWrite(LED1, estado);
        if (id == "L002") digitalWrite(LED2, estado);
        if (id == "L003") digitalWrite(LED3, estado);
        if (id == "L004") digitalWrite(LED4, estado);
      }
    }

    http.end();
  }
}

//ACTUALIZAR LUCES
void actualizarLuz(String idLuz, int estado) {

  HTTPClient http;

  http.begin("http://192.168.1.61:3000/luz");
  http.addHeader("Content-Type", "application/json");

  String json =
  "{"
  "\"IdLuz\":\"" + idLuz + "\","
  "\"Estado\":" + String(estado) +
  "}";

  http.POST(json);
  http.end();
}

//  LOOP 
void loop() {

  // 🔵 actualizar modo cada 3 segundos
  if (millis() - lastModo > 3000) {
    modo = getModo();
    lastModo = millis();
  }

  // ================= MODO AUTOMÁTICO =================
  if (modo == 1) {

  // PIR 1 → LED1
  if (digitalRead(PIR1) == HIGH) {
    digitalWrite(LED1, HIGH);
    actualizarLuz("L001", 1);
    e1 = true;
    t1 = millis();
    enviarDatos("S001", 1, "PIR");
  }

  if (e1 && millis() - t1 >= 5000) {
    digitalWrite(LED1, LOW);
    actualizarLuz("L001", 0);
    e1 = false;
  }

  // PIR 2 → LED2
  if (digitalRead(PIR2) == HIGH) {
    digitalWrite(LED2, HIGH);
    actualizarLuz("L002", 1);
    e2 = true;
    t2 = millis();
    enviarDatos("S002", 1, "PIR");
  }

  if (e2 && millis() - t2 >= 5000) {
    digitalWrite(LED2, LOW);
    actualizarLuz("L002", 0);
    e2 = false;
  }

  // LDR → LED3 + LED4
  int luz = analogRead(LDR);
  Serial.println(luz);

  if (millis() - lastSend > 2000) {
    enviarDatos("S003", luz, "LDR");
    lastSend = millis();
  }

  static bool estadoLDR = false;

if (luz < 1000 && !estadoLDR) {
    digitalWrite(LED3, HIGH);
    digitalWrite(LED4, HIGH);

    actualizarLuz("L003", 1);
    actualizarLuz("L004", 1);

    estadoLDR = true;
}

if (luz >= 1000 && estadoLDR) {
    digitalWrite(LED3, LOW);
    digitalWrite(LED4, LOW);

    actualizarLuz("L003", 0);
    actualizarLuz("L004", 0);

    estadoLDR = false;
}
 /*/ int luz = analogRead(LDR);
  Serial.println(luz);

  if (millis() - lastSend > 2000) {
    enviarDatos("S003", luz, "LDR");
    lastSend = millis();
  }

  if (luz < 1000) {
    digitalWrite(LED3, HIGH);
    digitalWrite(LED4, HIGH);
    actualizarLuz("L003", 1);
    actualizarLuz("L004", 1);
  } else {
    digitalWrite(LED3, LOW);
    digitalWrite(LED4, LOW);
    actualizarLuz("L003", 0);
    actualizarLuz("L004", 0);
  }*/
}

  // ================= MODO MANUAL =================
  else {

    Serial.println("Modo MANUAL activo");

  leerLuces();
  delay(1000);
  }
}