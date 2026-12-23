from typing import Literal
from pydantic import BaseModel, Field


class FeedbackIn(BaseModel):
    model_config = {"str_strip_whitespace": True}
    category: Literal["canteen", "hostel", "classes", "facilities"]
    text: str = Field(min_length=5, max_length=500)
