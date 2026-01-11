"""
Cloud Run Sandbox Executor - Executes generated code and captures screenshots
Uses Cloud Run Jobs for isolated, sandboxed execution
"""

import os
import json
import uuid
import base64
import asyncio
import tempfile
import subprocess
from typing import Dict, Any, List, Optional
from datetime import datetime

import httpx
from google.cloud import storage
from google.cloud import run_v2


class CloudRunSandbox:
    """
    Cloud Run Sandbox executes generated code in isolated containers.
    Replaces E2B with GCP-native solution.
    """
    
    def __init__(
        self, 
        project: str = "hushone-app", 
        region: str = "us-central1"
    ):
        """
        Initialize sandbox with GCP project.
        
        Args:
            project: GCP project ID
            region: GCP region for Cloud Run
        """
        self.project = project
        self.region = region
        self.storage_client = storage.Client(project=project)
        self.bucket_name = f"{project}-bwh-sandbox"
        
        # Ensure bucket exists
        self._ensure_bucket()
    
    def _ensure_bucket(self):
        """Ensure storage bucket exists for file uploads"""
        try:
            self.storage_client.get_bucket(self.bucket_name)
        except Exception:
            # Create bucket if not exists
            bucket = self.storage_client.create_bucket(
                self.bucket_name,
                location=self.region
            )
            print(f"Created bucket: {self.bucket_name}")
    
    async def execute_and_capture(
        self,
        variant: Dict[str, Any],
        timeout: int = 120
    ) -> Dict[str, Any]:
        """
        Execute a variant's code and capture screenshot.
        
        Args:
            variant: Variant with files to execute
            timeout: Maximum execution time in seconds
            
        Returns:
            Execution result with screenshot and errors
        """
        variant_id = variant.get("id", str(uuid.uuid4()))[:8]
        files = variant.get("files", {})
        
        print(f"  🚀 Executing variant {variant_id}")
        
        try:
            # Step 1: Upload files to Cloud Storage
            workspace_path = await self._upload_files(variant_id, files)
            
            # Step 2: Execute in Cloud Run Job
            execution_result = await self._run_in_cloud_run(
                variant_id=variant_id,
                workspace_path=workspace_path,
                timeout=timeout
            )
            
            # Step 3: Capture screenshot using Playwright
            screenshot_base64 = await self._capture_screenshot(
                variant_id=variant_id,
                preview_url=execution_result.get("preview_url")
            )
            
            # Step 4: Collect errors from build/runtime
            errors = execution_result.get("errors", [])
            console_logs = execution_result.get("console_logs", [])
            
            return {
                "variant_id": variant_id,
                "success": not errors,
                "screenshot_url": execution_result.get("screenshot_url"),
                "screenshot_base64": screenshot_base64,
                "preview_url": execution_result.get("preview_url"),
                "errors": errors,
                "console_logs": console_logs,
                "build_time_ms": execution_result.get("build_time_ms", 0),
                "executed_at": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"  ❌ Execution failed for {variant_id}: {str(e)}")
            return {
                "variant_id": variant_id,
                "success": False,
                "screenshot_url": None,
                "screenshot_base64": None,
                "preview_url": None,
                "errors": [str(e)],
                "console_logs": [],
                "executed_at": datetime.utcnow().isoformat()
            }
    
    async def _upload_files(
        self, 
        variant_id: str, 
        files: Dict[str, str]
    ) -> str:
        """
        Upload variant files to Cloud Storage.
        
        Args:
            variant_id: Unique variant identifier
            files: Dictionary of file paths to content
            
        Returns:
            Cloud Storage workspace path
        """
        bucket = self.storage_client.bucket(self.bucket_name)
        workspace_path = f"workspaces/{variant_id}"
        
        for file_path, content in files.items():
            blob_path = f"{workspace_path}/{file_path}"
            blob = bucket.blob(blob_path)
            
            # Upload file content
            blob.upload_from_string(content)
        
        print(f"    📁 Uploaded {len(files)} files to gs://{self.bucket_name}/{workspace_path}")
        return f"gs://{self.bucket_name}/{workspace_path}"
    
    async def _run_in_cloud_run(
        self,
        variant_id: str,
        workspace_path: str,
        timeout: int
    ) -> Dict[str, Any]:
        """
        Run build and serve in Cloud Run Job.
        
        For now, uses a simpler approach with local execution.
        In production, this would trigger a Cloud Run Job.
        
        Args:
            variant_id: Variant identifier
            workspace_path: Cloud Storage path to files
            timeout: Maximum execution time
            
        Returns:
            Execution result
        """
        # For MVP: Use local execution with subprocess
        # Production: Use Cloud Run Jobs API
        
        start_time = datetime.utcnow()
        errors = []
        console_logs = []
        
        try:
            # Create temporary directory
            with tempfile.TemporaryDirectory() as tmpdir:
                # Download files from Cloud Storage
                bucket = self.storage_client.bucket(self.bucket_name)
                prefix = f"workspaces/{variant_id}/"
                
                blobs = bucket.list_blobs(prefix=prefix)
                for blob in blobs:
                    relative_path = blob.name[len(prefix):]
                    local_path = os.path.join(tmpdir, relative_path)
                    
                    # Create directories
                    os.makedirs(os.path.dirname(local_path), exist_ok=True)
                    
                    # Download file
                    blob.download_to_filename(local_path)
                
                # Install dependencies
                npm_install = subprocess.run(
                    ["npm", "install"],
                    cwd=tmpdir,
                    capture_output=True,
                    text=True,
                    timeout=60
                )
                
                if npm_install.returncode != 0:
                    errors.append(f"npm install failed: {npm_install.stderr}")
                
                console_logs.append(npm_install.stdout)
                
                # Build the project
                npm_build = subprocess.run(
                    ["npm", "run", "build"],
                    cwd=tmpdir,
                    capture_output=True,
                    text=True,
                    timeout=120
                )
                
                if npm_build.returncode != 0:
                    errors.append(f"Build failed: {npm_build.stderr}")
                
                console_logs.append(npm_build.stdout)
        
        except subprocess.TimeoutExpired:
            errors.append("Build timed out")
        except Exception as e:
            errors.append(f"Execution error: {str(e)}")
        
        end_time = datetime.utcnow()
        build_time_ms = int((end_time - start_time).total_seconds() * 1000)
        
        return {
            "success": not errors,
            "errors": errors,
            "console_logs": console_logs,
            "build_time_ms": build_time_ms,
            "preview_url": None  # Would be set by Cloud Run Job
        }
    
    async def _capture_screenshot(
        self,
        variant_id: str,
        preview_url: Optional[str] = None
    ) -> Optional[str]:
        """
        Capture screenshot of the running app.
        Uses Playwright for headless browser rendering.
        
        Args:
            variant_id: Variant identifier
            preview_url: URL to capture
            
        Returns:
            Base64 encoded screenshot or None
        """
        if not preview_url:
            # If no live preview, capture from built files
            return None
        
        try:
            from playwright.async_api import async_playwright
            
            async with async_playwright() as p:
                # Cloud Run requires --no-sandbox and related flags
                # These are essential for running Chromium in containerized environments
                browser = await p.chromium.launch(
                    headless=True,
                    args=[
                        "--no-sandbox",
                        "--disable-setuid-sandbox",
                        "--disable-dev-shm-usage",
                        "--disable-gpu",
                        "--single-process",
                        "--no-zygote"
                    ]
                )
                page = await browser.new_page(viewport={"width": 1280, "height": 720})
                
                await page.goto(preview_url, wait_until="networkidle")
                
                # Wait for any animations to settle
                await asyncio.sleep(1)
                
                # Take screenshot
                screenshot_bytes = await page.screenshot(type="png")
                
                await browser.close()
                
                # Encode to base64
                screenshot_base64 = base64.b64encode(screenshot_bytes).decode("utf-8")
                
                # Optionally upload to Cloud Storage
                bucket = self.storage_client.bucket(self.bucket_name)
                blob = bucket.blob(f"screenshots/{variant_id}.png")
                blob.upload_from_string(screenshot_bytes, content_type="image/png")
                
                return screenshot_base64
                
        except Exception as e:
            print(f"    ⚠️ Screenshot capture failed: {str(e)}")
            return None
    
    async def cleanup(self, variant_id: str):
        """
        Clean up workspace after execution.
        
        Args:
            variant_id: Variant to clean up
        """
        try:
            bucket = self.storage_client.bucket(self.bucket_name)
            blobs = bucket.list_blobs(prefix=f"workspaces/{variant_id}/")
            
            for blob in blobs:
                blob.delete()
            
            print(f"    🧹 Cleaned up workspace for {variant_id}")
            
        except Exception as e:
            print(f"    ⚠️ Cleanup failed: {str(e)}")
    
    async def get_execution_status(
        self, 
        job_id: str
    ) -> Dict[str, Any]:
        """
        Get status of a Cloud Run Job execution.
        
        Args:
            job_id: Cloud Run Job execution ID
            
        Returns:
            Job status
        """
        # Would use Cloud Run Jobs API in production
        return {
            "job_id": job_id,
            "status": "completed",
            "message": "Execution complete"
        }
