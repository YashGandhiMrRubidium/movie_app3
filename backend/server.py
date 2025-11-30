from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# TMDB Proxy Endpoints
import aiohttp

TMDB_API_KEY = '3406c10b71da1ab29ee99578486e4280'
TMDB_BASE_URL = 'https://api.themoviedb.org/3'

@api_router.get("/movies/trending")
async def get_trending_movies():
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/trending/movie/day",
            params={"api_key": TMDB_API_KEY}
        ) as response:
            data = await response.json()
            return data.get('results', [])

@api_router.get("/movies/popular")
async def get_popular_movies():
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/movie/popular",
            params={"api_key": TMDB_API_KEY}
        ) as response:
            data = await response.json()
            return data.get('results', [])

@api_router.get("/movies/top-rated")
async def get_top_rated_movies():
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/movie/top_rated",
            params={"api_key": TMDB_API_KEY}
        ) as response:
            data = await response.json()
            return data.get('results', [])

@api_router.get("/movies/now-playing")
async def get_now_playing_movies():
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/movie/now_playing",
            params={"api_key": TMDB_API_KEY}
        ) as response:
            data = await response.json()
            return data.get('results', [])

@api_router.get("/movies/upcoming")
async def get_upcoming_movies():
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/movie/upcoming",
            params={"api_key": TMDB_API_KEY}
        ) as response:
            data = await response.json()
            return data.get('results', [])

@api_router.get("/movies/search")
async def search_movies(query: str):
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/search/movie",
            params={"api_key": TMDB_API_KEY, "query": query}
        ) as response:
            data = await response.json()
            return data.get('results', [])

@api_router.get("/movies/{movie_id}")
async def get_movie_details(movie_id: int):
    async with aiohttp.ClientSession() as session:
        async with session.get(
            f"{TMDB_BASE_URL}/movie/{movie_id}",
            params={"api_key": TMDB_API_KEY}
        ) as response:
            return await response.json()

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
