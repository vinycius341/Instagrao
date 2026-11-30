const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const Post = require("./Post");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/imagens", express.static(
    path.join(__dirname, "../frontend/imagens")
));

app.use("/uploads", express.static(
    path.join(__dirname, "uploads")
));

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "uploads"));
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }

});

const upload = multer({ storage });

let posts = [
    new Post(
        "/imagens/gtaiv.png",
        "Um dia incrível na praia!",
        [
            { id: 1, content: "Que lugar bonito!", createdAt: new Date() },
            { id: 2, content: "Adorei a foto!", createdAt: new Date() }
        ]
    ),

    new Post(
        "/imagens/gtav.png",
        "A natureza sempre surpreende.",
        []
    )
];

app.get("/api/posts", (req, res) => {

    res.json(posts);

});

app.post("/api/posts", upload.single("imagem"), (req, res) =>{
    const descricao = req.body.descricao;

    if (!descricao || !descricao.trim() || !req.file) {
        return res.status(400).json({
            erro: "Informe uma descrição e uma imagem."
        });
    }

    const imagem = `/uploads/${req.file.filename}`;

    const novoPost = new Post(imagem, descricao);

    posts.unshift(novoPost);
    res.status(201).json(novoPost)
});

app.put("/api/posts/:id", upload.single("imagem"), (req, res) => {
    const id = Number(req.params.id);
    const post = posts.find((p) => p.id === id);

    if(!post){
        return res.status(404).json({erro: "Publicação não encontrada"});
    }

    const novaImagem = req.file
        ? `/uploads/${req.file.filename}`
        : null;

    post.editarPost(req.body.descricao, novaImagem);

    res.json(post);
})

app.delete("/api/posts/:id", (req, res) => {

    const id = Number(req.params.id);

    const tamanhoAnterior = posts.length;

    posts = posts.filter((p) => p.id !== id);

    if (posts.length === tamanhoAnterior) {
        return res.status(404).json({
            erro: "Publicação não encontrada."
        });
    }

    res.status(204).end();

});

app.patch("/api/posts/:id/like", (req, res) => {

    const id = Number(req.params.id);

    const post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).json({
            erro: "Publicação não encontrada."
        });
    }

    post.alternarCurtida();

    res.json(post);

});

app.post("/api/posts/:id/comments", (req, res) => {

    const id = Number(req.params.id);

    const post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).json({
            erro: "Publicação não encontrada."
        });
    }

    post.adicionarComentario(req.body.mensagem);

    res.json(post);

});

app.put("/api/posts/:id/comments/:commentId", (req, res) => {

    const id = Number(req.params.id);
    const commentId = Number(req.params.commentId);

    const post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).json({
            erro: "Publicação não encontrada."
        });
    }

    post.editarComentario(commentId, req.body.mensagem);

    res.json(post);

});

app.delete("/api/posts/:id/comments/:commentId", (req, res) => {

    const id = Number(req.params.id);
    const commentId = Number(req.params.commentId);

    const post = posts.find((p) => p.id === id);

    if (!post) {
        return res.status(404).json({
            erro: "Publicação não encontrada."
        });
    }

    post.excluirComentario(commentId);

    res.json(post);

});

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});