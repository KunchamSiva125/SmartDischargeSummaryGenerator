import asyncio
from app.db.base import engine
from sqlalchemy import text

async def migrate_db():
    print("Migrating RDS database schema...")
    try:
        async with engine.begin() as conn:
            # Add columns if they don't exist
            # Note: This is simple and might need refinement for different DB states, 
            # but it's a good step to ensure the columns are there.
            
            # 1. email
            try:
                await conn.execute(text("ALTER TABLE patients ADD COLUMN email VARCHAR(255) UNIQUE"))
                print("Added 'email' column")
            except Exception as e:
                print("'email' column might already exist or failed:", e)

            # 2. password_hash
            try:
                await conn.execute(text("ALTER TABLE patients ADD COLUMN password_hash VARCHAR(255)"))
                print("Added 'password_hash' column")
            except Exception as e:
                print("'password_hash' column might already exist or failed:", e)

            # 3. dob
            try:
                await conn.execute(text("ALTER TABLE patients ADD COLUMN dob DATE"))
                print("Added 'dob' column")
            except Exception as e:
                print("'dob' column might already exist or failed:", e)

            # 4. service
            try:
                await conn.execute(text("ALTER TABLE patients ADD COLUMN service VARCHAR(255)"))
                print("Added 'service' column to patients")
            except Exception as e:
                print("'service' column might already exist or failed:", e)

            # 5. users.password_hash
            try:
                await conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255)"))
                print("Added 'password_hash' column to users")
            except Exception as e:
                print("'password_hash' column might already exist or failed:", e)

            # 6. patients.doctor_id
            try:
                await conn.execute(text("ALTER TABLE patients ADD COLUMN doctor_id BIGINT"))
                print("Added 'doctor_id' column to patients")
            except Exception as e:
                print("'doctor_id' column might already exist or failed:", e)

            # 6a. Add FK Constraint
            try:
                await conn.execute(text("ALTER TABLE patients ADD CONSTRAINT fk_patients_doctor FOREIGN KEY (doctor_id) REFERENCES users(id)"))
                print("Added foreign key constraint to 'doctor_id'")
            except Exception as e:
                print("FK constraint might already exist or failed:", e)

            # 7. appwrite_user_id nullable
            try:
                await conn.execute(text("ALTER TABLE users ALTER COLUMN appwrite_user_id DROP NOT NULL"))
                print("Modified 'appwrite_user_id' to be nullable")
            except Exception as e:
                print("Failed to modify 'appwrite_user_id':", e)

            # 8. patients.latest_summary_s3_key
            try:
                await conn.execute(text("ALTER TABLE patients ADD COLUMN latest_summary_s3_key VARCHAR(255)"))
                print("Added 'latest_summary_s3_key' column to patients")
            except Exception as e:
                print("'latest_summary_s3_key' column might already exist or failed:", e)

        print("Migration attempt complete!")
    except Exception as e:
        print("Migration failed:", e)
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(migrate_db())
