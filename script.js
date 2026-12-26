const inputBox = document.getElementById("input-box");
const form = document.getElementById("form-tarefa");
const lista = document.getElementById("container-lista");
const CHAVE = "ludolist-tarefas";

let tarefas = carregar();

function carregar(){
    try{
        const salvas = localStorage.getItem(CHAVE);
        if(salvas) return JSON.parse(salvas);

        // Recupera as tarefas salvas pela versão anterior (em HTML)
        const antigo = localStorage.getItem("dados");
        if(!antigo) return [];
        const doc = new DOMParser().parseFromString(antigo, "text/html");
        return [...doc.querySelectorAll("li")].map(li => {
            li.querySelector(":scope > span")?.remove();
            return { texto: li.textContent, feita: li.classList.contains("checado") };
        });
    }catch{
        return [];
    }
}

function salvar(){
    localStorage.setItem(CHAVE, JSON.stringify(tarefas));
}

function criar(tag, classe, texto = ""){
    const el = document.createElement(tag);
    el.className = classe;
    el.textContent = texto;
    return el;
}

function botao(classe, simbolo, rotulo){
    const b = criar("button", classe, simbolo);
    b.type = "button";
    b.title = rotulo;
    b.setAttribute("aria-label", rotulo);
    return b;
}

function mostrarLista(){
    lista.replaceChildren(...tarefas.map(criarItem));
    atualizarResumo();
}

function atualizarResumo(){
    const total = tarefas.length;
    const feitas = tarefas.filter(t => t.feita).length;
    document.getElementById("resumo").textContent =
        total ? `${feitas} de ${total} concluídas` : "Nenhuma tarefa ainda";
    document.getElementById("barra").style.width = total ? `${feitas / total * 100}%` : "0";
    document.getElementById("vazio").hidden = total > 0;
}

function criarItem(tarefa){
    const li = criar("li", tarefa.feita ? "checado" : "");
    li.tarefa = tarefa;

    const alca = botao("alca", "⠿", "Arraste ou use as setas para mover");
    const check = criar("input", "check");
    check.type = "checkbox";
    check.checked = tarefa.feita;
    check.setAttribute("aria-label", "Concluir " + tarefa.texto);
    const texto = criar("span", "texto", tarefa.texto);
    const editar = botao("acao", "✎", "Editar");
    const remover = botao("acao", "×", "Remover");

    check.onchange = () => {
        tarefa.feita = check.checked;
        li.classList.toggle("checado", check.checked);
        salvar();
        atualizarResumo();
    };
    editar.onclick = () => editarItem(li);
    texto.ondblclick = () => editarItem(li);
    remover.onclick = () => {
        tarefas.splice(tarefas.indexOf(tarefa), 1);
        salvar();
        mostrarLista();
    };
    alca.onpointerdown = e => arrastar(e, li, alca);
    alca.onkeydown = e => {
        const passo = { ArrowUp: -1, ArrowDown: 1 }[e.key];
        if(!passo) return;
        e.preventDefault();
        const de = tarefas.indexOf(tarefa);
        const para = de + passo;
        if(para < 0 || para >= tarefas.length) return;
        tarefas.splice(de, 1);
        tarefas.splice(para, 0, tarefa);
        salvar();
        mostrarLista();
        lista.children[para].querySelector(".alca").focus();
    };

    li.append(alca, check, texto, editar, remover);
    return li;
}

// Enter ou clicar fora salva; Esc cancela
function editarItem(li){
    const texto = li.querySelector(".texto");
    if(!texto) return;
    const campo = criar("input", "edicao");
    campo.type = "text";
    campo.value = li.tarefa.texto;
    campo.setAttribute("aria-label", "Editar tarefa");
    texto.replaceWith(campo);
    campo.focus();

    let encerrado = false;
    function encerrar(gravar){
        if(encerrado) return;
        encerrado = true;
        const novo = campo.value.trim();
        if(gravar && novo){
            li.tarefa.texto = novo;
            salvar();
        }
        li.replaceWith(criarItem(li.tarefa));
    }
    campo.onblur = () => encerrar(true);
    campo.onkeydown = e => {
        if(e.key === "Enter") encerrar(true);
        if(e.key === "Escape") encerrar(false);
    };
}

// Funciona com mouse e com toque
function arrastar(e, li, alca){
    if(e.button !== 0) return;
    e.preventDefault();
    li.classList.add("arrastando");

    function mover(ev){
        const outros = [...lista.children].filter(item => item !== li);
        const proximo = outros.find(item => {
            const r = item.getBoundingClientRect();
            return ev.clientY < r.top + r.height / 2;
        });
        if((proximo || null) !== li.nextElementSibling){
            lista.insertBefore(li, proximo || null);
        }
    }
    function soltar(){
        document.removeEventListener("pointermove", mover);
        document.removeEventListener("pointerup", soltar);
        document.removeEventListener("pointercancel", soltar);
        li.classList.remove("arrastando");
        tarefas = [...lista.children].map(item => item.tarefa);
        salvar();
    }
    document.addEventListener("pointermove", mover);
    document.addEventListener("pointerup", soltar);
    document.addEventListener("pointercancel", soltar);
}

form.addEventListener("submit", e => {
    e.preventDefault();
    const texto = inputBox.value.trim();
    if(!texto){
        inputBox.focus();
        return;
    }
    tarefas.push({ texto, feita: false });
    inputBox.value = "";
    salvar();
    mostrarLista();
});

mostrarLista();
