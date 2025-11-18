import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";

const API_KEY = "6625538334ff22a8e966c3cab28efe08";

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      const res = await fetch(
        `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`
      );
      const data = await res.json();
      setMovie(data);
    };
    fetchMovie();
  }, [id]);

  if (!movie) return <p>Loading...</p>;

  // SVG circle settings
  const r = 80; // radius
  const strokeWidth = 25;
  const size = (r + strokeWidth) * 2; // total width/height of the SVG
  const center = size / 2;
  const circumference = 2 * Math.PI * r;
  const value = movie.vote_average || 0;
  const progress = Math.min(value / 10, 1);
  const offset = circumference - progress * circumference;

  return (
    <>
      <div className="pageBody">
        <div className="mainTitle">
          <Link
            to={`/`}
            style={{
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <h1>FOTY</h1>
          </Link>
        </div>
        <div className="moviePage">
          <div className="pageHeader">
            <div className="pageTitle">{movie.title}</div>
            <img
              src={
                movie.poster_path
                  ? `https://image.tmdb.org/t/p/w400${movie.poster_path}`
                  : "https://via.placeholder.com/400x600?text=No+Image"
              }
              alt={movie.title}
              style={{ borderRadius: "10px" }}
            />
            <p>
              <strong>{movie.release_date}</strong>
            </p>
          </div>
          <div className="overview">
            <div
              className="score"
              style={{ float: "left", paddingRight: "100%" }}
            >
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                style={{ transform: "rotate(-90deg)" }} // start from top
              >
                <circle
                  className="bg"
                  cx={center}
                  cy={center}
                  r={r}
                  strokeWidth={strokeWidth}
                  stroke="#ddd"
                  fill="none"
                />
                <circle
                  className="progress"
                  cx={center}
                  cy={center}
                  r={r}
                  strokeWidth={strokeWidth}
                  stroke="green"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{
                    transition: "stroke-dashoffset 0.35s",
                    transformOrigin: "center",
                  }}
                />
              </svg>
              <span className="score-text" style={{ fontWeight: "bold" }}>
                <h1>{Math.round(progress * 100)}% </h1>
              </span>
            </div>
            <p>
              <br /> <h2>Overview:</h2> <br /> {movie.overview}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
