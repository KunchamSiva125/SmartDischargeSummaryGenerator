# import pyppeteer
import asyncio
import os
from jinja2 import Environment, FileSystemLoader
from typing import Dict, Any

class PDFService:
    def __init__(self):
        # Setup Jinja2 for HTML templates
        template_dir = os.path.join(os.path.dirname(__file__), "../templates")
        os.makedirs(template_dir, exist_ok=True)
        self.jinja_env = Environment(loader=FileSystemLoader(template_dir))

    async def generate_pdf(self, template_name: str, context: Dict[str, Any]) -> bytes:
        """Render HTML from template and convert to PDF using Puppeteer."""
        template = self.jinja_env.get_template(template_name)
        html_content = template.render(context)

        import pyppeteer
        browser = await pyppeteer.launch(
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox']
        )
        page = await browser.newPage()
        await page.setContent(html_content)
        
        # Emulate screen for CSS media queries if needed
        await page.emulateMedia('screen')
        
        pdf_bytes = await page.pdf({
            'format': 'A4',
            'printBackground': True,
            'margin': {'top': '20px', 'right': '20px', 'bottom': '20px', 'left': '20px'}
        })
        
        await browser.close()
        return pdf_bytes

pdf_service = PDFService()
