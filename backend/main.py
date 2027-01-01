
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.predictor import predict_student, branches

app = FastAPI(
    title="HireScope 2.0 API",
    description="Student Placement Readiness and Company Recommendation System",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


class Student(BaseModel):

    Branch: str

    CGPA: float = Field(ge=0, le=10)

    Active_Backlogs: int = Field(ge=0)

    Python_Score: float = Field(ge=0, le=100)

    Java_Score: float = Field(ge=0, le=100)

    SQL_Score: float = Field(ge=0, le=100)

    DSA_Score: float = Field(ge=0, le=100)

    Aptitude_Score: float = Field(ge=0, le=100)

    Communication_Score: float = Field(ge=0, le=100)

    Projects_Completed: int = Field(ge=0)

    Internships_Completed: int = Field(ge=0)

    Certifications: int = Field(ge=0)


router = APIRouter()


@router.get("/")
def home():

    return {
        "project": "HireScope 2.0",
        "status": "Backend running successfully"
    }


@router.get("/branches")
def get_branches():

    return {"branches": list(branches)}


@router.post("/predict")
def predict(student: Student):

    try:
        return predict_student(student.model_dump())

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


app.include_router(router)
app.include_router(router, prefix="/api")
