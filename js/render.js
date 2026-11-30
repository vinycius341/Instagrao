const publicacao=document.getElementById("publicacao");
const telaFeed = document.getElementById("tela-feed");
const telaCriar = document.getElementById("tela-criar");
const telaEditar = document.getElementById("tela-editar");

function mostrarTela(tela) {
  telaFeed.hidden = tela !== "feed";
  telaCriar.hidden = tela !== "criar";
  telaEditar.hidden = tela !== "editar";
}

function renderizarCardPostagem(postagens) {

    //só formatação de data para o padrão
    const dataFormatada=postagens.createdAt.toLocaleString("pt-BR",{
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

    const listaComentarios=postagens.comments.map(
        (c)=>
        c.editando
            ? `
                <li data-comment-id="${c.id}">
                <form data-action="save-comment">
                    <input type="text" name="comentarioEditado" value="${c.content}" required />
                    <button type="submit">Salvar</button>
                    <button type="button" data-action="cancel-edit-comment">Cancelar</button>
                </form>
                </li>
            `
            : `
                <li data-comment-id="${c.id}">
                <span>${c.content}</span>
                <button type="button" data-action="edit-comment">Editar</button>
                <button type="button" data-action="delete-comment">Excluir</button>
                </li>
            `
        ).join("");

    const blocoLegenda=postagens.editandoLegenda ?
    `
        <form data-action="save-post">
            <div>
                <label>Trocar imagem (opcional):</label>
                <input type="file" name="novaImagem" accept="image/*" />
            </div>
            <div>
                <label>Descrição:</label>
                <input type="text" name="legenda" value="${postagens.description}" required />
            </div>
            <button type="submit">Salvar</button>
            <button type="button" data-action="cancel-edit-post">Cancelar</button>
        </form>
    
    `
    :`
        <div>
            <p>${postagens.description}</p>
            <button type="button" data-action="edit-post">Editar Legenda</button>
            <button type="button" data-action="delete-post">Excluir Post</button>
        </div>
    `;
   
  return `
            <article data-post-id=${postagens.id}>
                
                <img src= ${postagens.image} alt=${postagens.description}/>
                ${blocoLegenda}
                <small>Publicado: ${dataFormatada}</small>
                
                <div>
                    <button type="button" data-action="like">
                    ${postagens.liked ? "♥" : "♡"} ${postagens.likes}
                    </button>
                    <span> 🗩 ${postagens.comments.length} comentários</span>
                </div>

                <ul>${listaComentarios}</ul>
                <form data-action="add-comment">
                    <input type="text" name="comentario" placeholder="Adicione um comentário..." required />
                    <button type="submit">Comentar</button>
                </form>

            </article>`;
}
function renderizarFeed(listaPostagens ){
    //garantia ordem cronológica das postagens
    const ordenados=[...listaPostagens].sort(
        (a,b)=>b.createdAt-a.createdAt
    );
    publicacao.innerHTML=listaPostagens.map(renderizarCardPostagem).join("")

}
//elemntos de criar novo post
const btnNovaPublicacao = document.getElementById("btn-nova-publicacao");
const formNovoPost = document.getElementById("form-novo-post");
const btnCancelarPost = document.getElementById("btn-cancelar-post");

btnNovaPublicacao.addEventListener("click", () => {
    formNovoPost.reset();
    mostrarTela("criar");
});

btnCancelarPost.addEventListener("click", () => {
    formNovoPost.reset();
    mostrarTela("feed");
});

formNovoPost.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const inputImagem = document.getElementById("input-imagem");
  const inputDescricao = document.getElementById("input-descricao").value.trim();
  const arquivo = inputImagem.files[0];

  if (!arquivo) return;

  // Gera uma URL temporária para a imagem escolhida do computador
  const urlImagem = URL.createObjectURL(arquivo);

  
  const novoPost = new Post(urlImagem, inputDescricao.value);

  posts.unshift(novoPost); // Insere no início da lista
  renderizarFeed(posts);
  mostrarTela("feed");
});
const formEditarPost = document.getElementById("form-editar-post");
const btnCancelarEditar = document.getElementById("btn-cancelar-editar");

function abrirTelaEdicao(post) {
  document.getElementById("edit-post-id").value = post.id;
  document.getElementById("edit-preview-imagem").src = post.image;
  document.getElementById("edit-input-descricao").value = post.description;
  document.getElementById("edit-input-imagem").value = "";
  mostrarTela("editar");
}

btnCancelarEditar.addEventListener("click", () => {
  formEditarPost.reset();
  mostrarTela("feed");
});

formEditarPost.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const postId = Number(document.getElementById("edit-post-id").value);
  const novaDescricao = document.getElementById("edit-input-descricao").value;
  const arquivo = document.getElementById("edit-input-imagem").files[0];

  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  const urlNovaImagem = arquivo ? URL.createObjectURL(arquivo) : null;
  post.editarPost(novaDescricao, urlNovaImagem);

  renderizarFeed(posts);
  mostrarTela("feed");
});

//curtir,editar e excluir
publicacao.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button");
  if (!botao) return;

  const acao = botao.dataset.action;
  if (!acao) return;

  const article = botao.closest("article");
  const postId = Number(article.dataset.postId);
  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  if (acao === "like") {
    post.alternarCurtida();
  }

  if (acao === "edit-post") {
    abrirTelaEdicao(post);
    return;
  }
  if(acao === "cancel-edit-post"){
    post.editandoLegenda = false;
  }

  if (acao === "delete-post") {
    posts = posts.filter((p) => p.id !== postId);
  }

  if (acao === "edit-comment") {
    const li = botao.closest("li");
    const commentId = Number(li.dataset.commentId);
    post.abrirEdicaoComentario(commentId);
    
  }
  if (acao === "cancel-edit-comment") {
    const li = botao.closest("li");
    const commentId = Number(li.dataset.commentId);
    post.cancelarEdicaoComentario(commentId);
  }

  if (acao === "delete-comment") {
    const li = botao.closest("li");
    const commentId = Number(li.dataset.commentId);
    post.excluirComentario(commentId);
  }

  renderizarFeed(posts);
});

//comentarios
publicacao.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const form = evento.target;
  const acao = form.dataset.action;

  const article = form.closest("article");
  const postId = Number(article.dataset.postId);
  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  if (acao === "add-comment") {
    const input = form.elements.comentario;
    post.adicionarComentario(input.value);
  }

  if (acao === "save-post") {
    const input = form.elements.legenda;
    const inputNovaImagem = form.elements.novaImagem;
    const arquivo = inputNovaImagem.files[0];

    const urlNovaImagem = arquivo ? URL.createObjectURL(arquivo) : null;
    post.editarPost(input.value, urlNovaImagem);
  }
  //const input = form.elements.comentario;
  //post.adicionarComentario(input.value);
  if (acao === "save-comment") {
    const li = form.closest("li");
    const commentId = Number(li.dataset.commentId);
    const input = form.elements.comentarioEditado;
    post.editarComentario(commentId, input.value);
  }

  renderizarFeed(posts);
});

renderizarFeed(posts);