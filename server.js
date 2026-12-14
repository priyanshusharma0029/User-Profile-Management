const express = require("express");
const mongoose = require("mongoose");
const User = require("./models/user");

const port = 3000;

const app = express();
app.set("view engine", "ejs");

mongoose.connect("mongodb://127.0.0.1:27017/userApp")
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req,res)=>{
    res.render("login");
});

app.post("/create", async (req,res)=>{
    if(!req.body.Name || !req.body.Name.trim()) {
        return res.send("Name is required");
    }
    if(!req.body.Email || !req.body.Email.trim()){
        return res.send("Email is required");
    }

    if(!req.body.Email.includes("@")){
        return res.send("invalid Email");
    }

    if(!req.body.Image || !req.body.Image.trim()){
        return res.send("Image is required");
    }

    await User.create(req.body);
    res.redirect("/users");
});

app.get("/users", async (req, res)=>{
    const users = await User.find();
    res.render("users" , {users: users });
})

app.get("/search", async (req ,res)=>{
    const users = await User.find({
        Name: { $regex: req.query.Name, $options: "i" }
    });
    res.render("users", { users: users });
})

app.post("/delete/:id", async (req,res)=>{
    await User.findByIdAndDelete(req.params.id);
    res.redirect("/users");
})

app.get("/edit/:id", async (req,res)=>{
    const user = await User.findById(req.params.id);
    res.render("edit" , {user});
})

app.post("/update/:id", async (req, res)=>{
    if(!req.body.Name || !req.body.Name.trim()){
        return res.send("invalid Name");
    }
    if(!req.body.Email || !req.body.Email.trim()){
        return res.send("invalid Email");
    }
    if(!req.body.Image || !req.body.Image.trim()){
        return res.send("invalid Image");
    }

    await User.findByIdAndUpdate(req.params.id , req.body);
    res.redirect("/users");
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

