provider "aws" {
  region = var.aws_region
}

# RDS Postgres Instance
resource "aws_db_instance" "mediconnect_db" {
  allocated_storage    = 20
  storage_type         = "gp2"
  engine               = "postgres"
  engine_version       = "15.3"
  instance_class       = "db.t3.micro"
  name                 = "mediconnect"
  username             = var.db_username
  password             = var.db_password
  publicly_accessible  = false
  skip_final_snapshot  = true
}

# S3 Bucket for Summaries
resource "aws_s3_bucket" "summaries_bucket" {
  bucket = "mediconnect-summaries-${var.environment}"
}

# Secrets Manager for AI API Key
resource "aws_secretsmanager_secret" "ai_api_key" {
  name = "MediConnect/SUMMARY_API_KEY"
}

# SNS Topic for OTP SMS
resource "aws_sns_topic" "otp_sms" {
  name = "mediconnect-otp-sms"
}

# IAM Role for ECS/App
resource "aws_iam_role" "app_role" {
  name = "mediconnect-app-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = { Service = "ecs-tasks.amazonaws.com" }
      }
    ]
  })
}
