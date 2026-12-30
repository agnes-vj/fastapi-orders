# To run 
# fastapi dev main.py
# or) D:\Python code\fastapi\app> uvicorn main:app --reload
# To List all endpoints
# Swagger UI: 
# http://127.0.0.1:8000/docs (interactive list of all routes, methods, and schemas)
from fastapi import FastAPI, HTTPException, status
from typing import Any
from scalar_fastapi import get_scalar_api_reference

app = FastAPI()

db_order = {
             123: {
                    "content": "Wooden Table",
                    "status": "Processing",
                    "weight": 5.2
                  },
             124: {
                    "content": "Plastic Chair",
                    "status": "On Transit",
                    "weight": 1.3
                  },
             125: {
                    "content": "Mirror",
                    "status": "Delievered",
                    "weight": .5
                  },
             126: {
                    "content": "Shoe Rack",
                    "status": "processing",
                    "weight": 1.2
                  },
             127: {
                    "content": "MailBox",
                    "status": "Delievered",
                    "weight": .5
                  }
            }
@app.get("/")
def index():
    return "Welcome, Vimal"
#Path parameter
# path with 'latest' should come before {order_no}, else latest path will match first with {order_id} and throw error as it expects int after /status

@app.get("/orders")
def get_all_orders()-> dict[int, dict[str,Any]]:
    return db_order

@app.get("/status/latest")
def get_status_latest()-> dict[str, Any]:
    latest_order = max(db_order.keys())
    return db_order[latest_order]
   
@app.get("/status/{order_no}")
def get_status(order_no: int)-> dict[str, Any]:
    if order_no not in db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{order_no} - Given Order does not exists"
        )
    return db_order[order_no]
    #return {"detail": "Given order id does not exists"}

@app.post("/new_order")
def add_order(content: str, weight: float ) -> dict[str,int]:
    new_order_id = max(db_order.keys()) + 1
    db_order[new_order_id] = {
                    "order_id": new_order_id,
                    "content": content,
                    "status": "processing",
                    "weight": weight
                  }
    return {"order_id" : new_order_id}

@app.post("/new_order_reqbody")
def add_order_reqbody(data: dict[str,Any] ) -> dict[str,int]:
    new_order_id = max(db_order.keys()) + 1
    content = data["content"]
    weight = data["weight"]
    db_order[new_order_id] = {
                    "order_id": new_order_id,
                    "content": content,
                    "status": "processing",
                    "weight": weight
                  }
    return {"order_id" : new_order_id}

@app.put("/replace_order")
def replace_order(order_no : int, order_change: dict[str,Any]) -> dict[str,Any]:
    db_order[order_no] = order_change
    return db_order[order_no]

# dict update to change only part of dict value with new
@app.patch("/change_order")
def change_order(order_no : int, order_change: dict[str,Any]) -> dict[str,Any]:
    db_order[order_no].update(order_change)
    return db_order[order_no]

@app.delete("/order/{order_no}")
def delete_order(order_no : int) -> str:
    db_order.pop(order_no)
    return f"Order with order Number {order_no} deleted successfully!"

@app.get("/scalar", include_in_schema=False)
def get_scalardocs():
    return get_scalar_api_reference(
        openapi_url=app.openapi_url,
        title="Scalar API",
    )

#Query parameter

@app.get("/status")
def get_status_query(order_id: int | None = None) -> dict[str,Any]:
    return get_status(order_id)
    