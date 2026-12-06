
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from supabase import create_client

# Load credentials from .env
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError(
        "Supabase credentials missing. Check your .env file."
    )

# Connect to Supabase
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI(
    title="JACK n GRILL API",
    description="Backend for JACK n GRILL digital menu"
)

# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://cafe-menu-displayer.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to JACK n GRILL!",
        "status": "Running"
    }


@app.get("/menu")
def get_menu():
    try:
        response = (
            supabase.table("menu_items")
            .select("*")
            .eq("available", True)
            .order("id")
            .execute()
        )

        # Keep the "image" field expected by our React frontend
        items = []
        for item in response.data:
            item["image"] = item.get("image_url") or ""
            items.append(item)

        return items

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch menu: {str(e)}"
        )


@app.get("/categories")
def get_categories():
    try:
        response = (
            supabase.table("menu_items")
            .select("category")
            .eq("available", True)
            .execute()
        )

        categories = sorted({
            item["category"]
            for item in response.data
            if item.get("category")
        })

        return categories

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch categories: {str(e)}"
        )


@app.get("/menu/{item_id}")
def get_menu_item(item_id: int):
    try:
        response = (
            supabase.table("menu_items")
            .select("*")
            .eq("id", item_id)
            .eq("available", True)
            .limit(1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Menu item not found"
            )

        item = response.data[0]
        item["image"] = item.get("image_url") or ""

        return item

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch menu item: {str(e)}"
        )
