import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import "./App.css";

const API_KEY = "6625538334ff22a8e966c3cab28efe08";
const DISCOVER_URL = "https://api.themoviedb.org/3/discover/movie";
const SEARCH_URL = "https://api.themoviedb.org/3/search/movie";

const schema = yup.object().shape({
  searchQuery: yup.string(),
  yearFilter: yup
    .string()
    .matches(/^\d{4}$/, "Rok musi mieć dokładnie 4 cyfry.")
    .when("searchQuery", {
      is: (val) => !val || val.trim() === "",
      then: (schema) =>
        schema.required("Podaj tytuł lub rok aby wyszukać film."),
      otherwise: (schema) => schema.notRequired(),
    })
    .test("range", "Rok musi być między 1900 a 2030", (value) => {
      if (!value) return true;
      const num = Number(value);
      return num >= 1900 && num <= 2030;
    }),
});

export default function MovieList() {
  const [movies, setMovies] = useState([]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [genres, setGenres] = useState({});
  const [activeSearch, setActiveSearch] = useState({ query: "", year: "" });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      searchQuery: "",
      yearFilter: "",
    },
  });

  const searchQuery = watch("searchQuery");
  const yearFilter = watch("yearFilter");

  // Fetch genres once
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=en-US`
        );
        const data = await res.json();

        const map = {};
        data.genres.forEach((g) => (map[g.id] = g.name));
        setGenres(map);
      } catch (err) {
        console.error("Error fetching genres:", err);
      }
    };

    fetchGenres();
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        let url;

        if (activeSearch.query.trim() !== "") {
          url = new URL(SEARCH_URL);
          url.searchParams.append("api_key", API_KEY);
          url.searchParams.append("language", "en-US");
          url.searchParams.append("query", activeSearch.query);
          url.searchParams.append("page", page);
          if (activeSearch.year)
            url.searchParams.append("primary_release_year", activeSearch.year);
        } else {
          url = new URL(DISCOVER_URL);
          url.searchParams.append("api_key", API_KEY);
          url.searchParams.append("language", "en-US");
          url.searchParams.append("page", page);
          url.searchParams.append(
            "sort_by",
            sortOrder === "asc" ? "vote_average.asc" : "vote_average.desc"
          );
          url.searchParams.append("vote_count.gte", 50);
        }

        const res = await fetch(url);
        const data = await res.json();

        setMovies(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 500));
      } catch (err) {
        console.error("Error fetching movies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [sortOrder, page, activeSearch]);

  const handleSearch = (data) => {
    setPage(1);
    setActiveSearch({
      query: data.searchQuery.trim(),
      year: data.yearFilter.trim(),
    });
  };

  const handlePrev = () => page > 1 && setPage((p) => p - 1);
  const handleNext = () => page < totalPages && setPage((p) => p + 1);

  return (
    <div className="pageBody">
      <div className="mainTitle">
        <Link to={`/`} style={{ textDecoration: "none", color: "inherit" }}>
          <h1>FOTY</h1>
        </Link>
      </div>

      {/* Form */}
      <form className="controls" onSubmit={handleSubmit(handleSearch)}>
        <div className="searchBar">
          <input
            type="text"
            placeholder="Search by movie name..."
            className="searchInput"
            {...register("searchQuery")}
          />
          <button type="submit" className="searchButton">
            Search
          </button>
        </div>

        {errors.searchQuery && (
          <p className="error">{errors.searchQuery.message}</p>
        )}

        <div className="filterSort">
          <input
            type="number"
            placeholder="Filter by year (e.g. 1994)"
            className="yearFilter"
            {...register("yearFilter")}
          />
          {errors.yearFilter && (
            <p className="error">{errors.yearFilter.message}</p>
          )}

          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setPage(1);
            }}
            className="sortSelect"
          >
            <option value="desc">Sort by Rating ↓</option>
            <option value="asc">Sort by Rating ↑</option>
          </select>
        </div>
      </form>

      {loading ? (
        <p>Loading movies...</p>
      ) : movies.length > 0 ? (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(8, minmax(200px, 1fr))",
              gap: "1rem",
            }}
          >
            {movies.map((movie) => {
              const r = 20;
              const strokeWidth = 6;
              const circumference = 2 * Math.PI * r;
              const value = movie.vote_average || 0;
              const progress = Math.min(value / 10, 1);
              const offset = circumference - progress * circumference;

              return (
                <Link
                  key={movie.id}
                  to={`/movie/${movie.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div className="movie" style={{ cursor: "pointer" }}>
                    <img
                      src={
                        movie.poster_path
                          ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
                          : "https://via.placeholder.com/300x450?text=No+Image"
                      }
                      alt={movie.title}
                      style={{ width: "100%", borderRadius: "10px" }}
                    />
                    <h3 style={{ fontSize: "1rem", margin: "0.5rem 0" }}>
                      {movie.title}
                    </h3>

                    <div className="movie-info">
                      <div className="header">
                        <div className="score">
                          <svg width="60" height="60">
                            <circle
                              className="bg"
                              cx="30"
                              cy="30"
                              r={r}
                              strokeWidth={strokeWidth}
                            />
                            <circle
                              className="progress"
                              cx="30"
                              cy="30"
                              r={r}
                              strokeWidth={strokeWidth}
                              strokeDasharray={circumference}
                              strokeDashoffset={offset}
                            />
                          </svg>
                          <span className="score-text">
                            {Math.round(progress * 100)}%
                          </span>
                        </div>

                        <div className="genres">
                          {movie.genre_ids?.length ? (
                            movie.genre_ids.map((id) => (
                              <span key={id} className="genre">
                                {genres[id] + " "}
                              </span>
                            ))
                          ) : (
                            <span className="no-genre">No Genres</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="date">
                      <p>{movie.release_date?.slice(0, 4) || "Unknown"}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div
            style={{
              alignItems: "center",
              padding: "1rem",
              textAlign: "center",
            }}
          >
            <button
              onClick={handlePrev}
              disabled={page <= 1}
              className="searchButton"
            >
              ⬅ Prev
            </button>
            <span style={{ color: "white" }}>
              Page {page} / {totalPages}
            </span>
            <button
              onClick={handleNext}
              disabled={page >= totalPages}
              className="searchButton"
            >
              Next ➡
            </button>
          </div>
        </>
      ) : (
        <p>No movies found.</p>
      )}
    </div>
  );
}
