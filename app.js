const STORAGE_KEY = "anime-vault-v2";

let anime =
JSON.parse(
localStorage.getItem(STORAGE_KEY)
|| "[]"
);

let activeFilter = "all";
let draggedId = null;
let editingId = null;

/* -------------------------- */
/* SAVE */
/* -------------------------- */

function save() {

 localStorage.setItem(
  STORAGE_KEY,
  JSON.stringify(anime)
 );

 updateStats();
}

/* -------------------------- */
/* ID */
/* -------------------------- */

function createId(){

 return Date.now().toString() +
 Math.random()
 .toString(36)
 .slice(2,8);
}

/* -------------------------- */
/* STATS */
/* -------------------------- */

function updateStats(){

 totalAnime.textContent =
 anime.length;

 avgRating.textContent =
 anime.length
 ? (
   anime.reduce(
    (sum,a)=>sum+a.rating,
    0
   ) / anime.length
 ).toFixed(1)
 : "0";

 favoriteCount.textContent =
 anime.filter(
  a=>a.favorite
 ).length;

 rewatchCount.textContent =
 anime.reduce(
  (sum,a)=>
  sum + a.rewatches,
  0
 );
}

/* -------------------------- */
/* ADD */
/* -------------------------- */

function addAnime(){

 const animeData = {

  id:
  editingId || createId(),

  title:
  title.value.trim(),

  image:
  image.value.trim(),

  rating:
  Number(rating.value)||8,

  genres:
  genres.value
   .split(",")
   .map(g=>g.trim())
   .filter(Boolean),

  episodesWatched:
  Number(
   episodesWatched.value
  )||0,

  totalEpisodes:
  Number(
   totalEpisodes.value
  )||0,

  rewatches:
  Number(
   rewatches.value
  )||0,

  notes:
  notes.value.trim(),

  tier:
  tier.value,

  favorite:
  false,

  status:
  "plan"
 };

 if(!animeData.title){

  alert(
   "Please enter a title."
  );

  return;
 }

 if(editingId){

  const old =
  anime.find(
   a=>a.id===editingId
  );

  anime =
  anime.map(a=>

   a.id===editingId

   ? {
      ...animeData,

      favorite:
      old.favorite,

      status:
      old.status
     }

   : a
  );

 }else{

  anime.push(animeData);
 }

 clearForm();

 save();

 render();
}

/* -------------------------- */
/* CLEAR FORM */
/* -------------------------- */

function clearForm(){

 editingId = null;

 title.value="";
 image.value="";
 rating.value="";
 genres.value="";
 episodesWatched.value="";
 totalEpisodes.value="";
 rewatches.value=0;
 notes.value="";
 tier.value="S";

 addBtn.textContent =
 "➕ Add Anime";
}

/* -------------------------- */
/* EDIT */
/* -------------------------- */

function editAnime(id){

 const item =
 anime.find(
  a=>a.id===id
 );

 if(!item) return;

 editingId = id;

 title.value =
 item.title;

 image.value =
 item.image;

 rating.value =
 item.rating;

 genres.value =
 item.genres.join(", ");

 episodesWatched.value =
 item.episodesWatched;

 totalEpisodes.value =
 item.totalEpisodes;

 rewatches.value =
 item.rewatches;

 notes.value =
 item.notes;

 tier.value =
 item.tier;

 addBtn.textContent =
 "💾 Save Changes";

 window.scrollTo({
  top:0,
  behavior:"smooth"
 });
}

/* -------------------------- */
/* DELETE */
/* -------------------------- */

function deleteAnime(id){

 if(
 !confirm(
 "Delete this anime?"
 )
 ) return;

 anime =
 anime.filter(
  a=>a.id!==id
 );

 save();

 render();
}

/* -------------------------- */
/* FAVORITE */
/* -------------------------- */

function toggleFavorite(id){

 const item =
 anime.find(
  a=>a.id===id
 );

 if(!item) return;

 item.favorite =
 !item.favorite;

 save();

 render();
}

/* -------------------------- */
/* CARD */
/* -------------------------- */

function createCard(item){

 const card =
 document.createElement("div");

 card.className="card";

 card.draggable=true;

 card.dataset.id=item.id;

 const progress =
 item.totalEpisodes
 ? Math.min(
   100,
   (
    item.episodesWatched /
    item.totalEpisodes
   ) * 100
  )
 : 0;

 card.innerHTML=`

 <img
 class="cover"
 src="${
 item.image ||
 'https://placehold.co/300x450?text=Anime'
 }">

 <div class="card-content">

  <div class="card-title">

   <span class="anime-title">
    ${item.title}
   </span>

   <span>
    ⭐ ${item.rating}
   </span>

  </div>

  <div class="genre-container">
   ${item.genres
    .map(
     g=>
     `<span class="genre">${g}</span>`
    )
    .join("")
   }
  </div>

  <div class="progress">

    <div
      class="progress-fill"
      style="
      width:${progress}%">
    </div>

  </div>

  <span
   class="progress-label">

   ${item.episodesWatched}
   /
   ${item.totalEpisodes}
   Episodes

  </span>

  <div class="notes">

   ${item.notes || ""}

  </div>

  <div class="notes">

   🔄 Rewatched:
   ${item.rewatches}

  </div>

  <div class="card-actions">

   <button
   class="small-btn favorite-btn"
   onclick="
   toggleFavorite(
   '${item.id}'
   )">

   ${
   item.favorite
   ? "❤️"
   : "🤍"
   }

   </button>

   <button
   class="small-btn edit-btn"
   onclick="
   editAnime(
   '${item.id}'
   )">

   ✏️

   </button>

   <button
   class="small-btn delete-btn"
   onclick="
   deleteAnime(
   '${item.id}'
   )">

   🗑️

   </button>

  </div>

 </div>
 `;

 card.addEventListener(
 "dragstart",
 ()=>{

  draggedId =
  item.id;

  card.classList.add(
   "dragging"
  );
 });

 card.addEventListener(
 "dragend",
 ()=>{

  card.classList.remove(
   "dragging"
  );
 });

 return card;
}

/* -------------------------- */
/* DRAG STATUS */
/* -------------------------- */

function setupDrops(){

 document
 .querySelectorAll(
 ".list"
 )
 .forEach(zone=>{

  zone.addEventListener(
   "dragover",
   e=>{

    e.preventDefault();

    zone.classList.add(
     "drop-hover"
    );
   });

  zone.addEventListener(
   "dragleave",
   ()=>{

    zone.classList.remove(
     "drop-hover"
    );
   });

  zone.addEventListener(
   "drop",
   e=>{

    e.preventDefault();

    zone.classList.remove(
     "drop-hover"
    );

    const item =
    anime.find(
     a=>
     a.id===draggedId
    );

    if(!item) return;

    item.status =
    zone.id;

    save();

    render();
   });

 });

 document
 .querySelectorAll(
 ".tier-list"
 )
 .forEach(zone=>{

  zone.addEventListener(
   "dragover",
   e=>{

    e.preventDefault();

    zone.classList.add(
     "drop-hover"
    );
   });

  zone.addEventListener(
   "dragleave",
   ()=>{

    zone.classList.remove(
     "drop-hover"
    );
   });

  zone.addEventListener(
   "drop",
   e=>{

    e.preventDefault();

    zone.classList.remove(
     "drop-hover"
    );

    const item =
    anime.find(
     a=>
     a.id===draggedId
    );

    if(!item) return;

    item.tier =
    zone.id;

    save();

    render();
   });

 });

}

/* -------------------------- */
/* EXPORT */
/* -------------------------- */

function exportData(){

 const blob =
 new Blob(
  [
   JSON.stringify(
    anime,
    null,
    2
   )
  ],
  {
   type:
   "application/json"
  }
 );

 const a =
 document.createElement(
 "a"
 );

 a.href =
 URL.createObjectURL(
  blob
 );

 a.download =
 "anime-vault-backup.json";

 a.click();
}

/* -------------------------- */
/* IMPORT */
/* -------------------------- */

function importData(file){

 const reader =
 new FileReader();

 reader.onload =
 event => {

   anime =
   JSON.parse(
   event.target.result
   );

   save();

   render();
 };

 reader.readAsText(
 file
 );
}

/* -------------------------- */
/* RENDER */
/* -------------------------- */

function render(){

 const searchTerm =
 search.value
 .toLowerCase();

 [
  "favorites",
  "plan",
  "watched",
  "unfinished",
  "S",
  "A",
  "B",
  "C",
  "D"
 ]
 .forEach(id=>{

  const el =
  document.getElementById(
   id
  );

  if(el)
   el.innerHTML="";
 });

 anime

 .filter(item=>{

  const matchesSearch =

  item.title
  .toLowerCase()
  .includes(
   searchTerm
  );

  if(!matchesSearch)
   return false;

  if(
   activeFilter==="all"
  ) return true;

  if(
   activeFilter==="favorites"
  ){
   return item.favorite;
  }

  return (
   item.status===
   activeFilter
  );
 })

 .forEach(item=>{

  const mainCard =
  createCard(item);

  const tierCard =
  createCard(item);

  const favCard =
  createCard(item);

  document
  .getElementById(
   item.status
  )
  .appendChild(
   mainCard
  );

  document
  .getElementById(
   item.tier
  )
  .appendChild(
   tierCard
  );

  if(item.favorite){

   document
   .getElementById(
    "favorites"
   )
   .appendChild(
    favCard
   );
  }

 });

 setupDrops();

 updateStats();
}

/* -------------------------- */
/* EVENTS */
/* -------------------------- */

addBtn.addEventListener(
 "click",
 addAnime
);

search.addEventListener(
 "input",
 render
);

filterStatus.addEventListener(
 "change",
 ()=>{
  activeFilter =
  filterStatus.value;

  render();
 }
);

document
.querySelectorAll(
 ".filter-pill"
)
.forEach(btn=>{

 btn.addEventListener(
 "click",
 ()=>{

 document
 .querySelectorAll(
 ".filter-pill"
 )
 .forEach(
 el=>
 el.classList.remove(
 "active"
 )
 );

 btn.classList.add(
 "active"
 );

 activeFilter =
 btn.dataset.filter;

 render();

 });
});

themeBtn.addEventListener(
 "click",
 ()=>{

 document.body
 .classList.toggle(
 "light"
 );

 localStorage.setItem(
 "anime-theme",

 document.body
 .classList.contains(
 "light"
 )
 );
});

if(
 localStorage.getItem(
 "anime-theme"
 )==="true"
){
 document.body
 .classList.add(
 "light"
 );
}

exportBtn.addEventListener(
 "click",
 exportData
);

importFile.addEventListener(
 "change",
 e=>{

 const file =
 e.target.files[0];

 if(file)
 importData(file);

 }
);

updateStats();
render();
