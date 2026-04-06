const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = 5000;


/* =========================
   Middleware
========================= */
app.use(cors());
app.use(express.json());


/* =========================
   Auth Routes
========================= */
app.use("/auth", authRoutes);


/* =========================
   MongoDB Connection
========================= */
mongoose.connect("mongodb://127.0.0.1:27017/travelDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));


/* =========================
   Photo Schema
========================= */
const photoSchema = new mongoose.Schema({
username: String,
place: String,
spot: String,
image: String,
caption: String,
category: String
},{ timestamps: true });

const Photo = mongoose.model("Photo", photoSchema);


/* =========================
   Route Schema  ← FIX: was missing entirely
========================= */
const routeSchema = new mongoose.Schema({
  place: { type: String, unique: true },
  route: String
});

const Route = mongoose.model("Route", routeSchema);


/* =========================
   Upload Folder Setup
========================= */
const uploadPath = path.join(__dirname,"uploads");

if(!fs.existsSync(uploadPath)){
fs.mkdirSync(uploadPath);
}

app.use("/uploads", express.static(uploadPath));


/* =========================
   Multer Config
========================= */
const storage = multer.diskStorage({
destination: function(req,file,cb){
cb(null, uploadPath);
},
filename: function(req,file,cb){
const uniqueName = Date.now() + "-" + file.originalname;
cb(null, uniqueName);
}
});

const upload = multer({ storage });


/* =========================
   Upload Photo API
========================= */
app.post("/upload", upload.single("photo"), async (req,res)=>{
try{
const { username, place, spot, caption, category } = req.body;
const file = req.file;

if(!username || !place || !spot || !file){
return res.status(400).json({message:"Missing data"});
}

const newPhoto = new Photo({
username: username,
place: place.toLowerCase().trim(),
spot: spot,
image: `/uploads/${file.filename}`,
caption: caption || "No caption",
category: category || "general"
});

await newPhoto.save();
res.json({message:"Uploaded successfully"});

}catch(error){
console.error(error);
res.status(500).json({message:"Upload failed"});
}
});


/* =========================
   Get Photos by Place
========================= */
app.get("/photos/:place", async (req,res)=>{
try{
const place = req.params.place.toLowerCase().trim();
const photos = await Photo.find({ place });
res.json(photos);
}catch(error){
console.error(error);
res.status(500).json({message:"Error fetching photos"});
}
});


/* =========================
   GET Route by Place  ← FIX: entire endpoint was missing
========================= */
app.get("/routes/:place", async (req, res) => {
try {
const place = req.params.place.toLowerCase().trim();
const routeDoc = await Route.findOne({ place });

if (routeDoc) {
  res.json({ route: routeDoc.route });
} else {
  res.json({ route: null });
}

} catch (error) {
console.error(error);
res.status(500).json({ message: "Route fetch error" });
}
});


/* =========================
   Ranking API
========================= */
app.get("/ranking/:place", async (req,res)=>{
try{
const place = req.params.place.toLowerCase();
const ranking = await Photo.aggregate([
{ $match: { place } },
{ $group:{ _id:"$spot", count:{ $sum:1 } } },
{ $sort:{ count:-1 } }
]);
res.json(ranking);
}catch(error){
console.error(error);
res.status(500).json({message:"Ranking error"});
}
});


/* =========================
   ADMIN: Get Photos by Username
========================= */
app.get("/admin/user/:username", async (req,res)=>{
try{
const username = req.params.username;
const photos = await Photo.find({ username }).sort({ createdAt:-1 });
res.json(photos);
}catch(error){
console.error(error);
res.status(500).json({message:"Admin fetch error"});
}
});


/* =========================
   ADMIN: Save / Update Route  ← FIX: now actually saves to DB
========================= */
app.post("/admin/routes", async (req, res) => {
try {
const { place, route } = req.body;

if (!place || !route) {
  return res.status(400).json({ message: "Place and route required" });
}

await Route.findOneAndUpdate(
  { place: place.toLowerCase().trim() },
  { route },
  { upsert: true, new: true }
);

res.json({ message: "Route saved" });

} catch (error) {
console.error(error);
res.status(500).json({ message: "Route save failed" });
}
});


/* =========================
   ADMIN: Update Photo
========================= */
app.put("/photos/update/:id", async (req,res)=>{
try{
const { place, spot, category } = req.body;
await Photo.findByIdAndUpdate(req.params.id,{
place: place.toLowerCase().trim(),
spot: spot,
category: category
});
res.json({message:"Updated successfully"});
}catch(error){
console.error(error);
res.status(500).json({message:"Update failed"});
}
});


/* =========================
   Delete Photo
========================= */
app.delete("/photos/delete/:id", async (req,res)=>{
try{
const photo = await Photo.findById(req.params.id);

if (photo) {
  const filePath = path.join(__dirname, photo.image);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  await Photo.findByIdAndDelete(req.params.id);
}

res.json({message:"Deleted successfully"});
}catch(error){
console.error(error);
res.status(500).json({message:"Delete failed"});
}
});


/* =========================
   Start Server
========================= */
app.listen(PORT, ()=>{
console.log(`Server running on http://localhost:${PORT}`);
});