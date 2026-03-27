from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()
from extensions import db, jwt

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/smart_money')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'super-secret-key')
    
    # Initialize Extensions
    db.init_app(app)
    jwt.init_app(app)
    CORS(app)
    
    # Blueprints
    from auth_routes import auth_bp
    from transactions import transaction_bp
    from dashboard_routes import dashboard_bp
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(transaction_bp, url_prefix='/api/transactions')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    
    @app.route('/')
    def index():
        return {"message": "BudgetBuddy API is running!"}
    
    return app

if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        db.create_all()
    app.run(debug=True)
