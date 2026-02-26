const API_KEY = "6e6cd087";
const API_URL = `https://www.omdbapi.com/?apikey=${API_KEY}&s=batman`;

const movieListEl = document.getElementById("movie-list");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");

async function fetchMovies() {
  try {
    const res = await fetch(API_URL);

    if (!res.ok) {
      throw new Error(`HTTP 오류: ${res.status}`);
    }

    const data = await res.json();

    if (data.Response === "False") {
      throw new Error(data.Error || "영화를 찾을 수 없습니다.");
    }

    const rawMovies = data.Search || [];

    // 중복 제거 (imdbID 기준)
    const uniqueMap = new Map();
    rawMovies.forEach((movie) => {
      const key = movie.imdbID || `${movie.Title}_${movie.Year}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, movie);
      }
    });

    const uniqueMovies = Array.from(uniqueMap.values());

    // 연도 기준 내림차순 정렬 (최신 작품이 먼저)
    uniqueMovies.sort((a, b) => {
      const yearA = parseInt(a.Year, 10) || 0;
      const yearB = parseInt(b.Year, 10) || 0;
      return yearB - yearA;
    });

    renderMovies(uniqueMovies);
    loadingEl.style.display = "none";
  } catch (err) {
    loadingEl.style.display = "none";
    errorEl.style.display = "block";
    errorEl.textContent = `데이터를 불러오지 못했습니다: ${err.message}`;
  }
}

function renderMovies(movies) {
  movieListEl.innerHTML = "";

  movies.forEach((movie) => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const posterWrapper = document.createElement("div");
    posterWrapper.className = "movie-poster-wrapper";

    const img = document.createElement("img");
    img.className = "movie-poster";

    if (movie.Poster && movie.Poster !== "N/A") {
      img.src = movie.Poster;
      img.alt = `${movie.Title} 포스터`;
    } else {
      img.alt = "포스터 없음";
    }

    posterWrapper.appendChild(img);

    const title = document.createElement("h3");
    title.className = "movie-title";
    title.textContent = movie.Title;

    const meta = document.createElement("div");
    meta.className = "movie-meta";
    meta.textContent = `${movie.Year} · ${movie.Type}`;

    card.appendChild(posterWrapper);
    card.appendChild(title);
    card.appendChild(meta);

    movieListEl.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", fetchMovies);
