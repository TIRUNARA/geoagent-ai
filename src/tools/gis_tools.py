import os
import io
import numpy as np
from PIL import Image
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def compute_ndvi(image_bytes: bytes) -> tuple[bytes, float]:
    """
    Computes Normalized Difference Vegetation Index (NDVI) heatmap.
    Returns (heatmap_image_bytes, mean_ndvi_score).
    """
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    arr = np.array(img, dtype=np.float32)
    
    red = arr[:, :, 0]
    green = arr[:, :, 1]
    nir = arr[:, :, 2] # Use blue/green approximation or NIR channel
    
    denom = (nir + red)
    denom[denom == 0] = 1.0
    ndvi = (nir - red) / denom
    
    mean_ndvi = float(np.mean(ndvi))
    
    # Map NDVI (-1 to 1) to Green/Yellow/Brown heatmap Palette
    norm_ndvi = np.clip((ndvi + 1.0) / 2.0, 0.0, 1.0)
    
    r_map = (1.0 - norm_ndvi) * 255
    g_map = norm_ndvi * 220
    b_map = np.zeros_like(norm_ndvi)
    
    heatmap = np.stack([r_map, g_map, b_map], axis=-1).astype(np.uint8)
    heatmap_img = Image.fromarray(heatmap)
    
    buf = io.BytesIO()
    heatmap_img.save(buf, format="PNG")
    return buf.getvalue(), mean_ndvi

def compute_ndwi(image_bytes: bytes) -> tuple[bytes, float]:
    """
    Computes Normalized Difference Water Index (NDWI) heatmap.
    Returns (heatmap_image_bytes, mean_ndwi_score).
    """
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    arr = np.array(img, dtype=np.float32)
    
    green = arr[:, :, 1]
    nir = arr[:, :, 2]
    
    denom = (green + nir)
    denom[denom == 0] = 1.0
    ndwi = (green - nir) / denom
    
    mean_ndwi = float(np.mean(ndwi))
    
    # Map NDWI to Deep Blue / Cyan Water Palette
    norm_ndwi = np.clip((ndwi + 1.0) / 2.0, 0.0, 1.0)
    
    r_map = (1.0 - norm_ndwi) * 50
    g_map = norm_ndwi * 150
    b_map = norm_ndwi * 255
    
    heatmap = np.stack([r_map, g_map, b_map], axis=-1).astype(np.uint8)
    heatmap_img = Image.fromarray(heatmap)
    
    buf = io.BytesIO()
    heatmap_img.save(buf, format="PNG")
    return buf.getvalue(), mean_ndwi

def generate_pdf_report(
    roi_name: str,
    coordinates: str,
    mean_ndvi: float,
    mean_ndwi: float,
    agent_summary: str
) -> bytes:
    """
    Generates a professional PDF Executive Intelligence Brief.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    story = []
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=20,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=12
    )
    h2_style = ParagraphStyle(
        'Heading2Custom',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=10,
        spaceAfter=8
    )
    body_style = ParagraphStyle(
        'BodyCustom',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#334155')
    )
    
    # Header
    story.append(Paragraph("🛰️ GeoAgent AI — Executive Spatial Intelligence Brief", title_style))
    story.append(Paragraph("<b>Target Event:</b> Google 'All Things Agentic' Hackathon Submission", body_style))
    story.append(Spacer(1, 12))
    
    # Metrics Table
    data = [
        ["Metric / Parameter", "Value / Assessment"],
        ["Region of Interest (ROI)", roi_name],
        ["Coordinates (Lat, Lon)", coordinates],
        ["Spatial Resolution Enhancement", "Sentinel-2 10m -> 2.5m (PyTorch SRMNet)"],
        ["Mean NDVI (Vegetation Index)", f"{mean_ndvi:.4f} ({'Healthy Vegetation' if mean_ndvi > 0.3 else 'Sparse / Bare Soil'})"],
        ["Mean NDWI (Water Index)", f"{mean_ndwi:.4f} ({'Water Body Present' if mean_ndwi > 0.1 else 'Low Moisture'})"],
    ]
    
    t = Table(data, colWidths=[200, 320])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor('#F8FAFC')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
    ]))
    story.append(t)
    story.append(Spacer(1, 16))
    
    # Agent Executive Summary
    story.append(Paragraph("🧠 Gemini 3.5 Autonomous Agent Summary & Recommendations", h2_style))
    story.append(Paragraph(agent_summary.replace("\n", "<br/>"), body_style))
    story.append(Spacer(1, 16))
    
    # Footer Note
    story.append(Paragraph("<i>Report generated autonomously by GeoAgent AI on Google Cloud Run.</i>", body_style))
    
    doc.build(story)
    return buffer.getvalue()
