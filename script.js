// ---------- Popular Places ----------
const popularPlaces = {
nellore: [
"Ranganatha Temple",
"Pulicat Lake",
"Mypadu Beach",
"Narasimha Swamy Temple",
"Udayagiri Fort"
],
gudur: [
"Venugopala Swamy Temple",
"Chennakesava Temple",
"Pulicat Bird Sanctuary"
],
goa: [
"Baga Beach",
"Calangute Beach",
"Fort Aguada",
"Dudhsagar Waterfalls"
]
};


// ---------- Upload Photo ----------
async function uploadPhoto(){

const place=document.getElementById("placeName").value.trim();
const spot=document.getElementById("spotName").value.trim();
const category=document.getElementById("category").value;
const caption=document.getElementById("caption").value.trim();
const file=document.getElementById("photo").files[0];
const username = localStorage.getItem("user");

if(!place || !spot || !file || !category){
alert("Place, spot, category and photo are required");
return;
}

const formData=new FormData();

// ✅ FIXED
formData.append("place", place.toLowerCase().trim());

formData.append("spot",spot);
formData.append("caption",caption);
formData.append("category",category);
formData.append("photo",file);
formData.append("username", username);

try{

const response=await fetch("http://localhost:5000/upload",{
method:"POST",
body:formData
});

const result=await response.json();

document.getElementById("status").innerText=result.message;

setTimeout(()=>{
window.location.href="index.html";
},1000);

}catch(error){

console.error(error);
alert("Upload failed. Is backend running?");

}

}


// ---------- Search Place ----------
async function searchPlace(){

const place=document.getElementById("placeInput").value.trim().toLowerCase();
const gallery=document.getElementById("gallery");
const selectedCategory=document.getElementById("filterCategory")?.value;

gallery.innerHTML="";

if(!place){
gallery.innerHTML="<p>Please enter a place name</p>";
return;
}

try{

// ---------- ROUTE ----------
const routeRes = await fetch(`http://localhost:5000/routes/${place}`);
const routeData = await routeRes.json();

if(routeData.route){
const routeBox=document.createElement("div");
routeBox.className="route-box";

routeBox.innerHTML=`
<h3>🧭 Travel Route</h3>
<p>${routeData.route}</p>
`;

gallery.appendChild(routeBox);
}


// ---------- FETCH PHOTOS ----------
const response=await fetch(`http://localhost:5000/photos/${place}`);
const photos=await response.json();

console.log("Photos:", photos);

let filteredPhotos=photos;

if(selectedCategory){
filteredPhotos=photos.filter(photo=>photo.category===selectedCategory);
}


// ---------- NO PHOTOS ----------
if(filteredPhotos.length===0){

if(popularPlaces[place]){

const card=document.createElement("div");
card.className="photo-card";

card.innerHTML=`
<h4>📍 Popular Places in ${place}</h4>
<ul>
${popularPlaces[place].map(p=>`<li>${p}</li>`).join("")}
</ul>
`;

gallery.appendChild(card);

}else{

const msg=document.createElement("p");
msg.innerText="No photos or popular places found";
gallery.appendChild(msg);

}

return;
}


// ---------- DISPLAY PHOTOS ----------
filteredPhotos.forEach(item=>{

const card=document.createElement("div");
card.className="photo-card";

card.innerHTML=`
<img src="http://localhost:5000${item.image}" alt="photo">

<div class="photo-info">
<h4>📍 ${item.spot}</h4>
<p>${item.caption}</p>
<small style="color:#0077ff;font-weight:500;">
Category: ${item.category}
</small>
</div>
`;

gallery.appendChild(card);

});

}catch(error){

console.error(error);

const err=document.createElement("p");
err.innerText="Failed to fetch photos";
gallery.appendChild(err);

}

}


// ---------- Delete Photo ----------
async function deletePhoto(id){

if(!confirm("Delete this photo?")) return;

try{

await fetch(`http://localhost:5000/photos/delete/${id}`,{
method:"DELETE"
});

searchPlace();

}catch(error){

console.error(error);
alert("Delete failed");

}

}


// ---------- Enter Key Search ----------
document.getElementById("placeInput")?.addEventListener("keypress",function(e){

if(e.key==="Enter"){
searchPlace();
}

});