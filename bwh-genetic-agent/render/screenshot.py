"""
Screenshot Renderer - Captures screenshots of generated applications
Uses Playwright for headless browser rendering with multiple viewport sizes
"""

import asyncio
import base64
import os
import tempfile
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from playwright.async_api import async_playwright, Browser, Page


@dataclass
class ScreenshotResult:
    """Result from screenshot capture"""
    success: bool
    screenshot_base64: Optional[str] = None
    viewport: str = "desktop"
    width: int = 1280
    height: int = 720
    error: Optional[str] = None
    console_logs: List[str] = None
    network_errors: List[str] = None


@dataclass 
class ViewportConfig:
    """Viewport configuration for screenshots"""
    name: str
    width: int
    height: int
    device_scale_factor: float = 1.0
    is_mobile: bool = False
    has_touch: bool = False


# Standard viewports for testing
VIEWPORTS = {
    "desktop": ViewportConfig("desktop", 1280, 720),
    "desktop_hd": ViewportConfig("desktop_hd", 1920, 1080),
    "tablet": ViewportConfig("tablet", 768, 1024, is_mobile=True, has_touch=True),
    "mobile": ViewportConfig("mobile", 375, 667, is_mobile=True, has_touch=True),
    "mobile_landscape": ViewportConfig("mobile_landscape", 667, 375, is_mobile=True, has_touch=True),
}


class ScreenshotRenderer:
    """
    Renders screenshots of web applications using Playwright.
    Supports multiple viewports and captures console logs.
    """
    
    def __init__(self, headless: bool = True):
        self.headless = headless
        self.browser: Optional[Browser] = None
        self._playwright = None
    
    async def __aenter__(self):
        await self.start()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.stop()
    
    async def start(self):
        """Start the browser instance"""
        self._playwright = await async_playwright().start()
        self.browser = await self._playwright.chromium.launch(
            headless=self.headless,
            args=[
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
            ]
        )
    
    async def stop(self):
        """Stop the browser instance"""
        if self.browser:
            await self.browser.close()
        if self._playwright:
            await self._playwright.stop()
    
    async def capture_screenshot(
        self,
        url: str,
        viewport: str = "desktop",
        wait_for_network_idle: bool = True,
        timeout_ms: int = 30000,
        full_page: bool = False,
    ) -> ScreenshotResult:
        """
        Capture a screenshot of a URL with specified viewport.
        
        Args:
            url: URL to capture
            viewport: Viewport name (desktop, tablet, mobile, etc.)
            wait_for_network_idle: Wait for network to be idle
            timeout_ms: Timeout in milliseconds
            full_page: Capture full page or just viewport
            
        Returns:
            ScreenshotResult with base64 encoded screenshot
        """
        if not self.browser:
            await self.start()
        
        viewport_config = VIEWPORTS.get(viewport, VIEWPORTS["desktop"])
        console_logs = []
        network_errors = []
        
        try:
            # Create new context with viewport
            context = await self.browser.new_context(
                viewport={
                    "width": viewport_config.width,
                    "height": viewport_config.height
                },
                device_scale_factor=viewport_config.device_scale_factor,
                is_mobile=viewport_config.is_mobile,
                has_touch=viewport_config.has_touch,
            )
            
            page = await context.new_page()
            
            # Capture console logs
            page.on("console", lambda msg: console_logs.append(
                f"[{msg.type}] {msg.text}"
            ))
            
            # Capture network errors
            page.on("requestfailed", lambda request: network_errors.append(
                f"{request.method} {request.url}: {request.failure}"
            ))
            
            # Navigate to page
            await page.goto(
                url,
                wait_until="networkidle" if wait_for_network_idle else "domcontentloaded",
                timeout=timeout_ms
            )
            
            # Additional wait for any animations
            await page.wait_for_timeout(500)
            
            # Take screenshot
            screenshot_bytes = await page.screenshot(
                full_page=full_page,
                type="png"
            )
            
            await context.close()
            
            return ScreenshotResult(
                success=True,
                screenshot_base64=base64.b64encode(screenshot_bytes).decode('utf-8'),
                viewport=viewport,
                width=viewport_config.width,
                height=viewport_config.height,
                console_logs=console_logs,
                network_errors=network_errors,
            )
            
        except Exception as e:
            return ScreenshotResult(
                success=False,
                error=str(e),
                viewport=viewport,
                width=viewport_config.width,
                height=viewport_config.height,
                console_logs=console_logs,
                network_errors=network_errors,
            )
    
    async def capture_multiple_viewports(
        self,
        url: str,
        viewports: List[str] = None,
        **kwargs
    ) -> Dict[str, ScreenshotResult]:
        """
        Capture screenshots for multiple viewports.
        
        Args:
            url: URL to capture
            viewports: List of viewport names (defaults to desktop, tablet, mobile)
            **kwargs: Additional arguments passed to capture_screenshot
            
        Returns:
            Dictionary mapping viewport name to ScreenshotResult
        """
        if viewports is None:
            viewports = ["desktop", "tablet", "mobile"]
        
        results = {}
        for viewport in viewports:
            results[viewport] = await self.capture_screenshot(url, viewport, **kwargs)
        
        return results
    
    async def capture_from_html(
        self,
        html_content: str,
        viewport: str = "desktop",
        base_url: str = "http://localhost",
        **kwargs
    ) -> ScreenshotResult:
        """
        Capture screenshot from raw HTML content.
        
        Args:
            html_content: HTML string to render
            viewport: Viewport name
            base_url: Base URL for relative paths
            **kwargs: Additional arguments
            
        Returns:
            ScreenshotResult
        """
        if not self.browser:
            await self.start()
        
        viewport_config = VIEWPORTS.get(viewport, VIEWPORTS["desktop"])
        console_logs = []
        network_errors = []
        
        try:
            context = await self.browser.new_context(
                viewport={
                    "width": viewport_config.width,
                    "height": viewport_config.height
                },
                device_scale_factor=viewport_config.device_scale_factor,
                is_mobile=viewport_config.is_mobile,
                has_touch=viewport_config.has_touch,
            )
            
            page = await context.new_page()
            
            page.on("console", lambda msg: console_logs.append(
                f"[{msg.type}] {msg.text}"
            ))
            
            # Set HTML content directly
            await page.set_content(html_content, wait_until="networkidle")
            
            # Wait for any CSS/fonts to load
            await page.wait_for_timeout(1000)
            
            screenshot_bytes = await page.screenshot(type="png")
            
            await context.close()
            
            return ScreenshotResult(
                success=True,
                screenshot_base64=base64.b64encode(screenshot_bytes).decode('utf-8'),
                viewport=viewport,
                width=viewport_config.width,
                height=viewport_config.height,
                console_logs=console_logs,
                network_errors=network_errors,
            )
            
        except Exception as e:
            return ScreenshotResult(
                success=False,
                error=str(e),
                viewport=viewport,
                width=viewport_config.width,
                height=viewport_config.height,
                console_logs=console_logs,
                network_errors=network_errors,
            )
    
    async def capture_from_files(
        self,
        files: Dict[str, str],
        entry_file: str = "index.html",
        viewport: str = "desktop",
        **kwargs
    ) -> ScreenshotResult:
        """
        Capture screenshot from a dictionary of files.
        Creates a temp directory, writes files, and serves them.
        
        Args:
            files: Dictionary mapping filename to content
            entry_file: Entry HTML file to load
            viewport: Viewport name
            **kwargs: Additional arguments
            
        Returns:
            ScreenshotResult
        """
        # Create temp directory and write files
        with tempfile.TemporaryDirectory() as tmpdir:
            for filename, content in files.items():
                filepath = os.path.join(tmpdir, filename)
                os.makedirs(os.path.dirname(filepath), exist_ok=True)
                with open(filepath, 'w') as f:
                    f.write(content)
            
            # Use file:// URL
            entry_path = os.path.join(tmpdir, entry_file)
            file_url = f"file://{entry_path}"
            
            return await self.capture_screenshot(file_url, viewport, **kwargs)


class DevServerScreenshotRenderer(ScreenshotRenderer):
    """
    Extended renderer that can start a dev server and capture screenshots.
    Useful for React/Next.js apps that need a build step.
    """
    
    async def capture_with_dev_server(
        self,
        project_dir: str,
        dev_command: str = "npm run dev",
        port: int = 3000,
        startup_timeout: int = 60,
        viewport: str = "desktop",
        **kwargs
    ) -> ScreenshotResult:
        """
        Start a dev server, wait for it to be ready, and capture screenshot.
        
        Args:
            project_dir: Directory containing the project
            dev_command: Command to start dev server
            port: Port the dev server runs on
            startup_timeout: Max seconds to wait for server
            viewport: Viewport name
            **kwargs: Additional arguments
            
        Returns:
            ScreenshotResult
        """
        import subprocess
        import time
        import signal
        import httpx
        
        process = None
        try:
            # Start dev server
            process = subprocess.Popen(
                dev_command.split(),
                cwd=project_dir,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                preexec_fn=os.setsid
            )
            
            # Wait for server to be ready
            url = f"http://localhost:{port}"
            start_time = time.time()
            server_ready = False
            
            async with httpx.AsyncClient() as client:
                while time.time() - start_time < startup_timeout:
                    try:
                        response = await client.get(url, timeout=2)
                        if response.status_code == 200:
                            server_ready = True
                            break
                    except:
                        pass
                    await asyncio.sleep(1)
            
            if not server_ready:
                return ScreenshotResult(
                    success=False,
                    error=f"Dev server did not start within {startup_timeout}s",
                    viewport=viewport,
                )
            
            # Capture screenshot
            return await self.capture_screenshot(url, viewport, **kwargs)
            
        finally:
            # Kill the dev server process group
            if process:
                try:
                    os.killpg(os.getpgid(process.pid), signal.SIGTERM)
                except:
                    pass


async def render_and_score_variation(
    files: Dict[str, str],
    variation_id: str,
    renderer: ScreenshotRenderer = None,
) -> Dict[str, Any]:
    """
    Convenience function to render a variation and prepare for scoring.
    
    Args:
        files: Dictionary of files for the variation
        variation_id: ID of the variation
        renderer: Optional existing renderer to use
        
    Returns:
        Dictionary with screenshot results and metadata
    """
    close_renderer = renderer is None
    if renderer is None:
        renderer = ScreenshotRenderer(headless=True)
        await renderer.start()
    
    try:
        # Capture multiple viewports
        results = await renderer.capture_multiple_viewports(
            url="",  # Will use file capture
            viewports=["desktop", "mobile"]
        )
        
        # For file-based capture, use capture_from_files
        if "index.html" in files:
            desktop_result = await renderer.capture_from_files(
                files, "index.html", "desktop"
            )
            mobile_result = await renderer.capture_from_files(
                files, "index.html", "mobile"
            )
            results = {
                "desktop": desktop_result,
                "mobile": mobile_result
            }
        
        return {
            "variation_id": variation_id,
            "screenshots": {
                viewport: {
                    "success": result.success,
                    "base64": result.screenshot_base64,
                    "error": result.error,
                    "console_logs": result.console_logs,
                    "network_errors": result.network_errors,
                }
                for viewport, result in results.items()
            },
            "has_errors": any(
                not r.success or r.network_errors 
                for r in results.values()
            ),
        }
        
    finally:
        if close_renderer:
            await renderer.stop()
