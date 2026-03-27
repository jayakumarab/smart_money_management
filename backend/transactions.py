from flask import Blueprint, request, jsonify
from extensions import db
from models import Transaction
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

transaction_bp = Blueprint('transactions', __name__)

@transaction_bp.route('/', methods=['GET'])
@jwt_required()
def get_transactions():
    user_id = get_jwt_identity()
    transactions = Transaction.query.filter_by(user_id=user_id).order_by(Transaction.date.desc()).all()
    return jsonify([t.to_dict() for t in transactions]), 200

@transaction_bp.route('/', methods=['POST'])
@jwt_required()
def add_transaction():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    try:
        new_transaction = Transaction(
            amount=data.get('amount'),
            category=data.get('category'),
            type=data.get('type'),
            date=datetime.strptime(data.get('date'), '%Y-%m-%d').date() if data.get('date') else datetime.utcnow().date(),
            description=data.get('description'),
            user_id=user_id
        )
        db.session.add(new_transaction)
        db.session.commit()
        return jsonify(new_transaction.to_dict()), 201
    except Exception as e:
        return jsonify({"msg": str(e)}), 400

@transaction_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_transaction(id):
    user_id = get_jwt_identity()
    transaction = Transaction.query.filter_by(id=id, user_id=user_id).first()
    
    if not transaction:
        return jsonify({"msg": "Transaction not found"}), 404
    
    data = request.get_json()
    transaction.amount = data.get('amount', transaction.amount)
    transaction.category = data.get('category', transaction.category)
    transaction.type = data.get('type', transaction.type)
    if data.get('date'):
        transaction.date = datetime.strptime(data.get('date'), '%Y-%m-%d').date()
    transaction.description = data.get('description', transaction.description)
    
    db.session.commit()
    return jsonify(transaction.to_dict()), 200

@transaction_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_transaction(id):
    user_id = get_jwt_identity()
    transaction = Transaction.query.filter_by(id=id, user_id=user_id).first()
    
    if not transaction:
        return jsonify({"msg": "Transaction not found"}), 404
    
    db.session.delete(transaction)
    db.session.commit()
    return jsonify({"msg": "Transaction deleted"}), 200
