.PHONY: install dev build test clean

install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

dev:
	@echo "Starting backend on :8000 and frontend on :3000..."
	@echo "Run these in separate terminals:"
	@echo "  Terminal 1: cd backend && uvicorn app.main:app --reload --port 8000"
	@echo "  Terminal 2: cd frontend && npm run dev"
	@echo ""
	@echo "Or run both concurrently:"
	cd backend && uvicorn app.main:app --reload --port 8000 &
	cd frontend && npm run dev

build:
	docker compose build

test:
	cd backend && python -m pytest tests/ -v
	cd frontend && npm test

clean:
	rm -rf frontend/.next frontend/node_modules backend/__pycache__ backend/.pytest_cache
