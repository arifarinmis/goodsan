/* Videolar. Yeni video eklemek için VIDEOS dizisine kayıt ekleyin.
   YouTube videosu: { title: "Başlık", description: "Kısa açıklama", category: "Tanıtım", youtubeId: "VIDEO_ID" }
   Dosya videosu:   { title: "Başlık", description: "Kısa açıklama", category: "Tanıtım", file: "videolar/dosya.mp4" }
   YouTube kanalı açılınca YOUTUBE_CHANNEL_URL değerini kanal adresiyle doldurun.
   Dizi boşken Videolar bağlantısı menüde görünmez; ilk video eklenince kendiliğinden görünür. */
window.VIDEOS = [
  { title: "Ar-Ge ve Tasarım Merkezi Kurulumu ve Başvuru Şartları", description: "Ar-Ge ve tasarım merkezi kurulum süreci ile başvuru şartlarına genel bakış.", category: "Tanıtım", youtubeId: "wtIwvBzLwus" },
  { title: "KOSGEB Yeşil Sanayi Programı: Kısa Sunum", description: "Program özeti: destek tutarı, destek oranı, proje süresi ve geri ödeme koşulları.", category: "Tanıtım", file: "videolar/kosgeb-yesil-sanayi.mp4", poster: "videolar/kosgeb-yesil-sanayi.jpg" },
  { title: "Teknopark ve TEKMER Vergi Avantajları", description: "4691 ve 5746 sayılı kanunlar kapsamında iki teşvik sisteminin karşılaştırması.", category: "Tanıtım", file: "videolar/teknopark-vs-tekmer.mp4", poster: "videolar/teknopark-vs-tekmer.jpg" },
  { title: "Teknopark Muafiyet Raporu ve Ar-Ge Personeli", description: "Ar-Ge faaliyeti yürüten şirketler ve girişimciler için muafiyet raporu ve yazılımcı personel başlığı.", category: "Tanıtım", file: "videolar/teknopark-muafiyet-raporu.mp4", poster: "videolar/teknopark-muafiyet-raporu.jpg" }
];
window.YOUTUBE_CHANNEL_URL = "https://www.youtube.com/channel/UCIGg4OWox4gD8gfs48suyQg";
window.activeVideoCategory = "Tümü";

function videoEsc(s) {
  return String(s).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
}

function videoCategories() {
  var cats = ["Tümü"];
  for (var i = 0; i < window.VIDEOS.length; i++) {
    var c = window.VIDEOS[i].category;
    if (c && cats.indexOf(c) < 0) cats.push(c);
  }
  return cats;
}

function filterVideos(cat) {
  window.activeVideoCategory = cat;
  navigateTo("videolar");
}

function playVideo(i) {
  var v = window.VIDEOS[i];
  var box = document.getElementById("video-box-" + i);
  if (!v || !box || !v.youtubeId) return;
  box.innerHTML = '<iframe class="absolute inset-0 w-full h-full" src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtubeId) + '?autoplay=1&rel=0" title="' + videoEsc(v.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
}

function videoMedia(v, i) {
  if (v.youtubeId) {
    return '<button type="button" onclick="playVideo(' + i + ')" aria-label="Videoyu oynat" class="group absolute inset-0 w-full h-full">' +
      '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(v.youtubeId) + '/hqdefault.jpg" alt="' + videoEsc(v.title) + '" class="w-full h-full object-cover" />' +
      '<span class="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">' +
      '<span class="w-16 h-16 rounded-full bg-white/90 group-hover:bg-white flex items-center justify-center shadow-lg">' +
      '<svg class="w-7 h-7 text-brand-blue ml-1" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>' +
      "</span></span></button>";
  }
  if (v.file) {
    return '<video class="absolute inset-0 w-full h-full" controls preload="metadata"' + (v.poster ? ' poster="' + videoEsc(v.poster) + '"' : '') + ' src="' + videoEsc(v.file) + '"></video>';
  }
  return "";
}

function renderVideosPage() {
  var cat = window.activeVideoCategory;
  var cats = videoCategories();
  if (cats.indexOf(cat) < 0) cat = "Tümü";
  var tabs = "";
  if (cats.length > 2) {
    tabs = '<div class="flex flex-wrap gap-2 mt-8">';
    for (var t = 0; t < cats.length; t++) {
      var active = cats[t] === cat;
      tabs += '<button type="button" onclick="filterVideos(&quot;' + videoEsc(cats[t]) + '&quot;)" class="px-4 py-2 rounded-full text-sm font-semibold border transition-colors ' +
        (active ? "bg-brand-dark text-white border-brand-dark" : "bg-white text-brand-slate border-brand-border hover:border-brand-blue hover:text-brand-blue") + '">' + videoEsc(cats[t]) + "</button>";
    }
    tabs += "</div>";
  }
  var cards = "";
  for (var i = 0; i < window.VIDEOS.length; i++) {
    var v = window.VIDEOS[i];
    if (cat !== "Tümü" && v.category !== cat) continue;
    cards += '<article class="bg-white rounded-2xl border border-brand-border shadow-card overflow-hidden flex flex-col">' +
      '<div id="video-box-' + i + '" class="relative aspect-video bg-brand-dark">' + videoMedia(v, i) + "</div>" +
      '<div class="p-5 flex-1">' +
      (v.category ? '<span class="px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-blue text-[11px] font-semibold">' + videoEsc(v.category) + "</span>" : "") +
      '<h2 class="text-lg font-bold text-brand-dark mt-3 leading-snug">' + videoEsc(v.title) + "</h2>" +
      (v.description ? '<p class="text-sm text-brand-muted mt-2 leading-6">' + videoEsc(v.description) + "</p>" : "") +
      "</div></article>";
  }
  if (!cards) {
    cards = '<p class="text-brand-muted">Bu kategoride henüz video yok.</p>';
  }
  var channel = window.YOUTUBE_CHANNEL_URL
    ? '<a href="' + videoEsc(window.YOUTUBE_CHANNEL_URL) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-lg bg-brand-dark text-white text-sm font-semibold hover:opacity-90">YouTube kanalımızda izleyin &rarr;</a>'
    : "";
  return '<div class="page-animate">' +
    '<section class="bg-brand-bg border-b border-brand-border py-14">' +
    '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
    '<span class="text-xs font-bold tracking-wider uppercase text-brand-blue">VİDEOLAR</span>' +
    '<h1 class="text-3xl sm:text-4xl font-extrabold text-brand-dark mt-2">Tanıtım videoları</h1>' +
    '<p class="text-brand-muted mt-3 max-w-2xl">Hizmetlerimizi, destek programlarını ve süreçlerimizi anlatan videolar tek yerde.</p>' +
    channel + tabs +
    "</div></section>" +
    '<section class="py-14 bg-white"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
    '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">' + cards + "</div>" +
    "</div></section></div>";
}

window.addEventListener("load", function () {
  if (window.VIDEOS.length) {
    var els = document.querySelectorAll("[data-videos-nav]");
    for (var k = 0; k < els.length; k++) els[k].style.display = "";
  }
  setTimeout(function () {
    if ((location.hash || "") === "#videolar") navigateTo("videolar");
  }, 0);
});
