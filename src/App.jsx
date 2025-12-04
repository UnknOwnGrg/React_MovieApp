import { useEffect, useState } from "react"
import Search from "./components/Search"
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { useDebounce } from 'react-use'; 
import { updateSearchCount, client } from "./appwrite";

const API_BASE_URL = "https://api.themoviedb.org/3"; 
const API_KEY = import.meta.env.VITE_TMDB_API_KEY; 

const API_OPTIONS = {
  method : 'GET', 
  headers : {
    accept : 'application/json', 
    Authorization : `Bearer ${API_KEY}`
  }
}

const App = () => {
  const [searchTerm , setSearchTerm ] = useState('');
  const [errorMessage , setErrorMessage ]  = useState('');
  const [movieList, setMovieList] = useState([]);
  const [isLoading , setIsLodaing] = useState(false);
  const [debouncedSearchTerm ,setDebouncSearchedTerm ] = useState('');
 
  // Ping Appwrite backend to verify setup when app opens
  useEffect(() => {
    const pingAppwrite = async () => {
      try {
        await client.ping();
        
      } catch (error) {
        console.error(' Appwrite connection failed:', error);
      }
    };
    pingAppwrite();
  }, []);

  useDebounce(() =>   setDebouncSearchedTerm(searchTerm), 500, [searchTerm] );

  const fetchMovies = async (query = '') => {

    setIsLodaing(true); 
    setErrorMessage('');

    try {
      //to fetch the popular movies
      const endpoint = query ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`:  `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTIONS); 
      
      if(!response.ok){
        throw new Error('Failed to fetch movies');
      }

      const data = await response.json(); 
      
      if(data.Response === 'False'){
        setErrorMessage(data.Error || 'Faile to fetch movies');
        setMovieList([]);
        return ;
      }
      
      setMovieList(data.results || []);

      if(query && data.results.length > 0 ){
        await updateSearchCount({searchTerm: query, movie: data.results[0]});
      }


    } catch (error) {
      console.error('Error fetching movies : ', error);
      setErrorMessage('Error fetching movies. Please try again later.')
    } finally{
      setIsLodaing(false);
    }
  }

  useEffect(()=> {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);



  return (
    <main>
      <div className="pattern" />

      <div className="wrapper">
        <header> 
          <img src="./hero.png" alt="Hero Banner" />
          <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without the Hassle.</h1>

        <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>
        
        <section className="all-movies">
          <h2 className="mt-[40px]">All Movies</h2>

          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ): (
            <ul>
              {
                movieList.map(( movie ) => (
                 <MovieCard key={movie.id} movie={movie} />
                ))
              }
            </ul>
          ) }

        </section>
      </div>
    </main>
  )
}

export default App
