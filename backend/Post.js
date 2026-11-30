class Post {

    constructor(imagem, description, comentarios = []) {

        this.id = Date.now() + Math.floor(Math.random() * 1000);

        this.image = imagem;
        this.description = description;

        this.createdAt = new Date();

        this.likes = 0;
        this.liked = false;

        this.comments = comentarios;
    }

    alternarCurtida() {

        this.liked = !this.liked;

        this.likes += this.liked ? 1 : -1;

    }

    editarPost(novaLegenda, novaImagem = null) {

        if (!novaLegenda || !novaLegenda.trim()) return;

        this.description = novaLegenda.trim();

        if (novaImagem) {
            this.image = novaImagem;
        }

    }

    adicionarComentario(mensagem) {

        if (!mensagem || !mensagem.trim()) return;

        const novoComentario = {

            id: Date.now(),

            content: mensagem.trim(),

            createdAt: new Date()

        };

        this.comments.push(novoComentario);

    }

    excluirComentario(comentarioId) {

        this.comments = this.comments.filter(
            (c) => c.id !== comentarioId
        );

    }

    editarComentario(comentarioId, novoTexto) {

        if (!novoTexto || !novoTexto.trim()) return;

        const comentario = this.comments.find(
            (c) => c.id === comentarioId
        );

        if (comentario) {
            comentario.content = novoTexto.trim();
        }

    }

}

module.exports = Post;