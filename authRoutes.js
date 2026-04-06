const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();

/* SIGNUP */
router.post("/signup", async (req,res)=>{

try{

const {username,password} = req.body;

const existing = await User.findOne({username});

if(existing){
return res.json({message:"User already exists"});
}

const hashedPassword = await bcrypt.hash(password,10);

const newUser = new User({
username:username,
password:hashedPassword
});

await newUser.save();

res.json({message:"Signup successful"});

}catch(error){

res.status(500).json({message:"Server error"});

}

});


/* LOGIN */
router.post("/login", async (req,res)=>{

try{

const {username,password} = req.body;

const user = await User.findOne({username});

if(!user){
return res.json({message:"User not found"});
}

const match = await bcrypt.compare(password,user.password);

if(!match){
return res.json({message:"Wrong password"});
}

res.json({message:"Login successful"});

}catch(error){

res.status(500).json({message:"Server error"});

}

});

module.exports = router;