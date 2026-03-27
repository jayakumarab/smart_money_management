from flask import Blueprint, jsonify
from extensions import db
from models import Transaction
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from datetime import datetime

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_summary():
    user_id = get_jwt_identity()
    
    # Total Income and Expenses
    summary = db.session.query(
        func.sum(Transaction.amount).filter(Transaction.type == 'income').label('total_income'),
        func.sum(Transaction.amount).filter(Transaction.type == 'expense').label('total_expense')
    ).filter(Transaction.user_id == user_id).first()
    
    income = summary.total_income or 0
    expense = summary.total_expense or 0
    
    return jsonify({
        "total_income": income,
        "total_expense": expense,
        "balance": income - expense
    }), 200

@dashboard_bp.route('/category-wise', methods=['GET'])
@jwt_required()
def get_category_wise():
    user_id = get_jwt_identity()
    
    category_spending = db.session.query(
        Transaction.category,
        func.sum(Transaction.amount).label('total')
    ).filter(Transaction.user_id == user_id, Transaction.type == 'expense').group_by(Transaction.category).all()
    
    return jsonify({c[0]: c[1] for c in category_spending}), 200

@dashboard_bp.route('/monthly-summary', methods=['GET'])
@jwt_required()
def get_monthly_summary():
    user_id = get_jwt_identity()
    
    # Group by month and type
    monthly_data = db.session.query(
        func.date_trunc('month', Transaction.date).label('month'),
        Transaction.type,
        func.sum(Transaction.amount).label('total')
    ).filter(Transaction.user_id == user_id).group_by('month', Transaction.type).order_by('month').all()
    
    result = {}
    for m in monthly_data:
        month_str = m.month.strftime('%Y-%m')
        if month_str not in result:
            result[month_str] = {"income": 0, "expense": 0}
        result[month_str][m.type] = m.total
        
    return jsonify(result), 200
