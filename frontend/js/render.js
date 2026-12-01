const publicacao=document.getElementById("publicacao");
const telaFeed = document.getElementById("tela-feed");
const telaCriar = document.getElementById("tela-criar");
const telaEditar = document.getElementById("tela-editar");

const inputImagemCriar = document.getElementById("input-imagem");
const textoArquivo = document.getElementById("texto-arquivo");

inputImagemCriar.addEventListener("change", () => {
  textoArquivo.textContent = inputImagemCriar.files[0]
    ? inputImagemCriar.files[0].name
    : "Selecionar arquivo";
});

function mostrarTela(tela) {
  telaFeed.hidden = tela !== "feed";
  telaCriar.hidden = tela !== "criar";
  telaEditar.hidden = tela !== "editar";
  btnNovaPublicacao.hidden = tela !== "feed";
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
    const dataObj = new Date(postagens.createdAt);
    const dataFormatada=dataObj.toLocaleString("pt-BR",{
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

    const urlImagem = postagens.image.startsWith("http")
    ? postagens.image
    : `http://localhost:3000${postagens.image}`;

    const listaComentarios=(postagens.comments || []).map(
        (c)=>
        c.editando
            ? `
                <li data-comment-id="${c.id}">
                    <form class="form-editar-comentario" data-action="save-comment">
                        <input type="text" name="comentarioEditado" value="${c.content}" required />
                        <div class="form-acoes">
                            <button type="button" data-action="cancel-edit-comment">Cancelar</button>
                            <button type="submit">Salvar</button>
                        </div>
                    </form>
                </li>
            `
            : `
                <li data-comment-id="${c.id}">
                    <span>${c.content}</span>
                    <button type="button" class="btn-acao-icone" data-action="edit-comment" title="Editar">✏️</button>
                    <button type="button" class="btn-acao-icone" data-action="delete-comment" title="Excluir">🗑️</button>
                </li>
            `
        ).join("");

        const totalComentarios = (postagens.comments || []).length;
   
  return `
    <article class="post-card" data-post-id="${postagens.id}">
      <div class="post-header">
        <div class="post-autor">
          <div class="avatar">IG</div>
          <span class="username">instagrao_oficial</span>
        </div>
        <div class="post-opcoes">
          <button type="button" class="btn-acao-icone" data-action="edit-post" title="Editar">✏️</button>
          <button type="button" class="btn-acao-icone" data-action="delete-post" title="Excluir">🗑️</button>
        </div>
      </div>

      <img
        class="post-imagem"
        src="${urlImagem}"
        alt="${postagens.description}"
      />

      <div class="post-acoes">
        <button type="button" class="btn-icone" data-action="like">
          ${postagens.liked ? "♥" : "♡"}
        </button>
            <div class="post-acoes">
                  <span class="icone-comentario">💬 <small>${totalComentarios}</small>
                </span>
            </div>
        
      </div>

      <div class="post-curtidas">
        <strong>${postagens.likes} ${postagens.likes === 1 ? "curtida" : "curtidas"}</strong>
      </div>

      <div class="post-legenda">
        <p><strong>instagrao_oficial</strong> ${postagens.description}</p>
      </div>

      <ul class="post-comentarios">${listaComentarios}</ul>

      <time class="post-data">${dataFormatada}</time>

      <form class="form-comentario" data-action="add-comment">
        <input type="text" name="comentario" placeholder="Adicione um comentário..." required />
        <button type="submit" class="btn-publicar-comentario">Publicar</button>
      </form>
    </article>
    `;
}
function renderizarFeed(listaPostagens ){
    //garantia ordem cronológica das postagens
    const ordenados=[...listaPostagens].sort(
        (a,b)=>new Date(b.createdAt) - new Date(a.createdAt)
    );
    publicacao.innerHTML=ordenados.map(renderizarCardPostagem).join("")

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
const inputImagemEditar = document.getElementById("edit-input-imagem");
const textoArquivoEditar = document.getElementById("edit-texto-arquivo");

inputImagemEditar.addEventListener("change", () => {
  textoArquivoEditar.textContent = inputImagemEditar.files[0]
    ? inputImagemEditar.files[0].name
    : "Trocar imagem (opcional)";
});

function abrirTelaEdicao(post) {
document.getElementById("edit-post-id").value = post.id;
  document.getElementById("edit-preview-imagem").src = post.image.startsWith("http")
    ? post.image
    : `http://localhost:3000${post.image}`;
  document.getElementById("edit-input-descricao").value = post.description;
  document.getElementById("edit-input-imagem").value = "";
  textoArquivoEditar.textContent = "Trocar imagem (opcional)";
  mostrarTela("editar");
}

btnCancelarEditar.addEventListener("click", () => {
  formEditarPost.reset();
  textoArquivoEditar.textContent = "Trocar imagem (opcional)";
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