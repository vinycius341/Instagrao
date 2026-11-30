const publicacao=document.getElementById("publicacao");
const telaFeed = document.getElementById("tela-feed");
const telaCriar = document.getElementById("tela-criar");
const telaEditar = document.getElementById("tela-editar");

function mostrarTela(tela) {
  telaFeed.hidden = tela !== "feed";
  telaCriar.hidden = tela !== "criar";
  telaEditar.hidden = tela !== "editar";
}

async function carregarPosts() {

    try {

        const resposta = await fetch("http://localhost:3000/api/posts");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar publicações.");
        }

        posts = await resposta.json();

        // Converte as datas recebidas da API em objetos Date
        posts.forEach(post => {
            post.createdAt = new Date(post.createdAt);
        });

        renderizarFeed(posts);

    } catch (erro) {

        console.error("Erro:", erro);

    }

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
                
                <img
                    src="http://localhost:3000${postagens.image}"
                    alt="${postagens.description}"
                />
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

formNovoPost.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const inputImagem = document.getElementById("input-imagem");
    const inputDescricao = document.getElementById("input-descricao").value.trim();

    const arquivo = inputImagem.files[0];

    if (!arquivo || !inputDescricao) return;

    const dados = new FormData();

    dados.append("imagem", arquivo);
    dados.append("descricao", inputDescricao);

    try {
        const resposta = await fetch("http://localhost:3000/api/posts", {
            method: "POST",
            body: dados
        });

        if (!resposta.ok) {
            throw new Error("Erro ao criar publicação.");
        }

        await carregarPosts();

        formNovoPost.reset();
        mostrarTela("feed");

    } catch (erro) {
        console.error("Erro:", erro);
    }
});
const formEditarPost = document.getElementById("form-editar-post");
const btnCancelarEditar = document.getElementById("btn-cancelar-editar");

function abrirTelaEdicao(post) {
  document.getElementById("edit-post-id").value = post.id;
  document.getElementById("edit-preview-imagem").src = `http://localhost:3000${post.image}`;
  document.getElementById("edit-input-descricao").value = post.description;
  document.getElementById("edit-input-imagem").value = "";
  mostrarTela("editar");
}

btnCancelarEditar.addEventListener("click", () => {
  formEditarPost.reset();
  mostrarTela("feed");
});

formEditarPost.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const postId = Number(document.getElementById("edit-post-id").value);

    const novaDescricao = document.getElementById("edit-input-descricao").value.trim();

    const arquivo = document.getElementById("edit-input-imagem").files[0];

    const dados = new FormData();

    dados.append("descricao", novaDescricao);

    if (arquivo) {
        dados.append("imagem", arquivo);
    }

    try {
        const resposta = await fetch(`http://localhost:3000/api/posts/${postId}`, {
            method: "PUT",
            body: dados
        });

        if (!resposta.ok) {
            throw new Error("Erro ao editar publicação.");
        }

        await carregarPosts();

        formEditarPost.reset();
        mostrarTela("feed");

    } catch (erro) {
        console.error("Erro:", erro);
    }
});

//curtir,editar e excluir
publicacao.addEventListener("click", async (evento) => {
  const botao = evento.target.closest("button");
  if (!botao) return;

  const acao = botao.dataset.action;
  if (!acao) return;

  const article = botao.closest("article");
  const postId = Number(article.dataset.postId);
  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  if (acao === "like") {
    const resposta = await fetch(
            `http://localhost:3000/api/posts/${postId}/like`,
            {
                method: "PATCH"
            }
        );

        await carregarPosts();
        return;
  }

  if (acao === "edit-post") {
    abrirTelaEdicao(post);
    return;
  }
  if(acao === "cancel-edit-post"){
    post.editandoLegenda = false;
  }

  if (acao === "delete-post") {
        const resposta = await fetch(
            `http://localhost:3000/api/posts/${postId}`,
            {
                method: "DELETE"
            }
        );

        await carregarPosts();

        return;
  }  

  if (acao === "edit-comment") {
    const li = botao.closest("li");
    const commentId = Number(li.dataset.commentId);
    const comentario = post.comments.find(
        (c) => c.id === commentId
    );

    if (comentario) {
        comentario.editando = true;
    }
    
  }
  if (acao === "cancel-edit-comment") {
    const li = botao.closest("li");
    const commentId = Number(li.dataset.commentId);
    const comentario = post.comments.find(
        (c) => c.id === commentId
    );

    if (comentario) {
        comentario.editando = false;
    }
  }

  if (acao === "delete-comment") {
    const li = botao.closest("li");
    const commentId = Number(li.dataset.commentId);
    const resposta = await fetch(
            `http://localhost:3000/api/posts/${postId}/comments/${commentId}`,
            {
                method: "DELETE"
            }
        );

        await carregarPosts();
        return;
  }

  renderizarFeed(posts);
});

//comentarios
publicacao.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const form = evento.target;
  const acao = form.dataset.action;

  const article = form.closest("article");
  const postId = Number(article.dataset.postId);
  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  if (acao === "add-comment") {
    const input = form.elements.comentario;

    const resposta = await fetch(
        `http://localhost:3000/api/posts/${postId}/comments`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                mensagem: input.value.trim()
            })
        }
    );

    if (!resposta.ok) {
        throw new Error("Erro ao adicionar comentário.");
    }

    await carregarPosts();
    return;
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
    const resposta = await fetch(
            `http://localhost:3000/api/posts/${postId}/comments/${commentId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    mensagem: input.value.trim()
                })
            }
        );

        await carregarPosts();
        return;
  }

  renderizarFeed(posts);
});

carregarPosts();