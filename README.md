# ILP IT Asset Inventory Management System
Django REST Framework API + Next.js (App Router), shadcn/ui-style components, Redux Toolkit, Tailwind CSS.

## Backend
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations inventory && python manage.py migrate && python manage.py seed
python manage.py runserver            # http://localhost:8000/api/

## Frontend
cd frontend && npm install && npm run dev   # http://localhost:3000
(Optional: `npx shadcn@latest init` to swap in the official shadcn/ui components.)

## Flow mapping
Department -> Section -> Asset type (PC adds location) -> details + inspection -> observed status ->
issue? (remarks / "None") -> POST /api/assets/review/ searches by tag/hostname, updates or creates,
validates (400 + errors loops back to "Correct information") -> save -> next asset or finish.
