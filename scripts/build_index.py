from backend.ai.rag.vector_store import get_vector_store

def main():
    count = get_vector_store().build_from_directory()
    print(f"Indexed {count} documents.")

if __name__ == "__main__":
    main()