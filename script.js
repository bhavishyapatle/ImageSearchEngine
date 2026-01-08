
const imagesWrapper = document.querySelector(".images");
const loadMoreBtn = document.querySelector(".load-more");
const searchInput = document.querySelector(".search-box input");
const lightBox = document.querySelector(".lightbox");
const closeBtn = document.querySelector(".uil-times");
const downloadImgBtn = document.querySelector(".uil-import");

const apiKey = "OfGXtZyHDdfsKYeHqNKweMMwRUuDAHucE5JEfoPCtS5KZL7Xsry5UweC"; // Pexels API
const perPage = 15;
let currentPage = 1;
let searchTerm = null;

// Image Download
const downloadImg = (imgURL) => {
    fetch(imgURL)
        .then(res => res.blob())
        .then(file => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(file);
            a.download = new Date().getTime();
            a.click();
        })
        .catch(() => alert("Failed to download image!"));
};

// Lightbox Preview
const showLightBox = (name, img) => {
    lightBox.querySelector("img").src = img;
    lightBox.querySelector("span").innerText = name;
    downloadImgBtn.setAttribute("data-img", img);
    lightBox.classList.add("show");
    document.body.style.overflow = "hidden";
};

const hideLightbox = () => {
    lightBox.classList.remove("show");
    document.body.style.overflow = "auto";
};

// Generate HTML for Pexels Images
const generateHTML = (images) => {
    imagesWrapper.innerHTML += images.map(img =>
        `<li class="card" onclick="showLightBox('${img.photographer}', '${img.src.large2x}')">
            <img src="${img.src.large2x}" alt="img">
            <div class="details">
                <div class="photographer">
                    <i class="uil uil-camera"></i>
                    <span>${img.photographer}</span>
                </div>
                <button onclick="downloadImg('${img.src.large2x}');event.stopPropagation();">
                    <i class="uil uil-import"></i>
                </button>
            </div>
        </li>`
    ).join("");
};

// Generate Wikipedia Content
const generateWikipediaContent = (data) => {
    imagesWrapper.innerHTML = `
        <li class="card">
            <div class="wiki-summary" style="padding: 20px; max-width: 600px;">
                <h2>${data.title}</h2>
                <p style="margin: 10px 0;">${data.extract}</p>
                ${data.thumbnail ? `<img src="${data.thumbnail.source}" alt="${data.title}" style="max-width:100%; margin: 10px 0;">` : ""}
                <a href="${data.content_urls.desktop.page}" target="_blank" style="color: blue;">Read more on Wikipedia</a>
            </div>
        </li>
    `;
    loadMoreBtn.style.display = "none";
};

// Wikimedia Fallback
const fetchWikipediaSummary = (term) => {
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term)}`)
        .then(res => res.json())
        .then(data => {
            if (data.type === "standard") {
                generateWikipediaContent(data);
            } else {
                imagesWrapper.innerHTML = `<p>No relevant content found on Wikipedia either.</p>`;
            }
        })
        .catch(() => {
            imagesWrapper.innerHTML = `<p>Failed to fetch fallback content from Wikipedia.</p>`;
        });
};

// Fetch Pexels Images
const getImages = (apiURL, isLoadMore = false) => {
    loadMoreBtn.innerHTML = "Loading...";
    loadMoreBtn.classList.add("disabled");

    fetch(apiURL, {
        headers: { Authorization: apiKey }
    })
        .then(res => res.json())
        .then(data => {
            if (data.photos.length === 0 && !isLoadMore) {
                fetchWikipediaSummary(searchTerm);
            } else {
                generateHTML(data.photos);
                loadMoreBtn.innerHTML = "Load More";
                loadMoreBtn.classList.remove("disabled");
                loadMoreBtn.style.display = "block";
            }
        })
        .catch(() => {
            alert("Failed to load images!");
            loadMoreBtn.classList.remove("disabled");
        });
};

// Load More Button Handler
const loadMoreImages = () => {
    currentPage++;
    const apiURL = searchTerm
        ? `https://api.pexels.com/v1/search?query=${searchTerm}&page=${currentPage}&per_page=${perPage}`
        : `https://api.pexels.com/v1/curated?page=${currentPage}&per_page=${perPage}`;
    getImages(apiURL, true);
};

// Search Box Handler
const loadSearchImages = (e) => {
    if (e.target.value.trim() === "") return searchTerm = null;

    if (e.key === "Enter") {
        currentPage = 1;
        searchTerm = e.target.value.trim();
        imagesWrapper.innerHTML = "";

        // List of academic/abstract terms for Wikipedia fallback
        const nonVisualTerms = ["knapsack", "algorithm", "sorting", "queue", "stack", "binary", "graph", "problem", "data structure", "complexity"];

        const isAcademic = nonVisualTerms.some(term =>
            searchTerm.toLowerCase().includes(term)
        );

        if (isAcademic) {
            fetchWikipediaSummary(searchTerm);
            loadMoreBtn.style.display = "none";
        } else {
            const apiURL = `https://api.pexels.com/v1/search?query=${searchTerm}&page=${currentPage}&per_page=${perPage}`;
            getImages(apiURL);
        }
    }
};

// Initial Load
getImages(`https://api.pexels.com/v1/curated?page=${currentPage}&per_page=${perPage}`);

// Event Listeners
loadMoreBtn.addEventListener("click", loadMoreImages);
searchInput.addEventListener("keyup", loadSearchImages);
closeBtn.addEventListener("click", hideLightbox);
downloadImgBtn.addEventListener("click", (e) => downloadImg(e.target.dataset.img));
