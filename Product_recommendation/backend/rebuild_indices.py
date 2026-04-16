import asyncio
import os
from app.database import async_session_maker
from app.services.vector_store import rebuild_indexes_from_db, get_vector_store

async def rebuild():
    print("Initializing database session...")
    async with async_session_maker() as session:
        print("Rebuilding indexes...")
        await rebuild_indexes_from_db(session)
        print("Index rebuild complete.")

    # Verify
    store = get_vector_store("text")
    print(f"Text Index Size: {store.size}")
    
    # Check file
    if os.path.exists("data/indices/text_index.pkl"):
        print("Index file created successfully at data/indices/text_index.pkl")
    else:
        print("ERROR: Index file not found!")

if __name__ == "__main__":
    # Ensure directories exist
    os.makedirs("data/indices", exist_ok=True)
    asyncio.run(rebuild())
