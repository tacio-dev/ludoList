const inputBox = document.getElementById("input-box");
const containerLista = document.getElementById("container-lista");

function adicionarTarefa(){
    if(inputBox.value === ''){
        alert("Você precisa escrever algo!");
    }
    else{
        let li = document.createElement("li");
        li.innerHTML = inputBox.value;
        containerLista.appendChild(li);
        let span = document.createElement("span");
        span.innerHTML = "\u00d7";
        li.appendChild(span);
    }
    inputBox.value = "";
    salvarDados();
}

containerLista.addEventListener("click", function(e){
    if(e.target.tagName === "LI"){
        e.target.classList.toggle("checado");
        salvarDados();
    }
    else if(e.target.tagName === "SPAN"){
        e.target.parentElement.remove();
        salvarDados();
    }
}, false);

function salvarDados (){
    localStorage.setItem("dados", containerLista.innerHTML);
}

function mostrarLista(){
    containerLista.innerHTML = localStorage.getItem("dados");
}

mostrarLista();