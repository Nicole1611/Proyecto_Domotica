const API="http://localhost:3000";

async function login(){

    const Usuario=document.getElementById("usuario").value;
    const Contrasena=document.getElementById("contrasena").value;

    const respuesta=await fetch(API+"/login",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            Usuario,
            Contrasena
        })

    });

    if(respuesta.ok){

        window.location="index.html";

    }else{

        document.getElementById("mensaje").innerHTML="Usuario o contraseña incorrectos";

    }

}