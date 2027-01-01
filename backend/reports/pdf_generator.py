import io
from pathlib import Path
from django.conf import settings
from django.utils import timezone
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    HRFlowable,
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

FOREST_DARK = colors.HexColor('#14532D')
FOREST_MID = colors.HexColor('#166534')
FOREST_LIGHT = colors.HexColor('#F0FDF4')
SOLAR_YELLOW = colors.HexColor('#EAB308')
SLATE_TEXT = colors.HexColor('#1E293B')
MUTED_TEXT = colors.HexColor('#475569')
BORDER_COLOR = colors.HexColor('#CBD5E1')


def _draw_footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(BORDER_COLOR)
    canvas.setLineWidth(0.5)
    canvas.line(1.8 * cm, 1.6 * cm, A4[0] - 1.8 * cm, 1.6 * cm)

    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(MUTED_TEXT)
    canvas.drawString(
        1.8 * cm,
        1.1 * cm,
        'Green Energy Access Foundation (GEAF) - Bububu, Zanzibar, Tanzania | Official System Report',
    )
    canvas.drawRightString(
        A4[0] - 1.8 * cm,
        1.1 * cm,
        f'Page {canvas.getPageNumber()}',
    )
    canvas.restoreState()


def build_geaf_pdf_report(
    *,
    title,
    generated_by,
    date_from=None,
    date_to=None,
    summary_rows=None,
    sections=None,
):
    """
    Generate a clean, branded GEAF PDF report in memory and return bytes.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=1.8 * cm,
        rightMargin=1.8 * cm,
        topMargin=1.8 * cm,
        bottomMargin=2.2 * cm,
        title=f'GEAF - {title}',
        author='Green Energy Access Foundation (GEAF)',
    )

    styles = getSampleStyleSheet()
    org_style = ParagraphStyle(
        'GEAFOrg',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=15,
        textColor=FOREST_DARK,
        leading=18,
        spaceAfter=2,
    )
    slogan_style = ParagraphStyle(
        'GEAFSlogan',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9.5,
        textColor=FOREST_MID,
        spaceAfter=2,
    )
    meta_style = ParagraphStyle(
        'GEAFMeta',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        textColor=MUTED_TEXT,
    )
    report_title_style = ParagraphStyle(
        'GEAFTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        textColor=SLATE_TEXT,
        spaceBefore=8,
        spaceAfter=4,
    )
    section_heading_style = ParagraphStyle(
        'GEAFSection',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=11,
        textColor=FOREST_DARK,
        spaceBefore=12,
        spaceAfter=6,
    )
    cell_style = ParagraphStyle(
        'GEAFCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=SLATE_TEXT,
    )
    header_cell_style = ParagraphStyle(
        'GEAFHeaderCell',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.white,
    )

    elements = []

    # Header with official GEAF logo
    logo_path = Path(settings.GEAF_LOGO_PATH)
    header_text = [
        Paragraph('Green Energy Access Foundation (GEAF)', org_style),
        Paragraph('Powering Communities, Protecting Nature.', slogan_style),
        Paragraph(
            'Bububu, Zanzibar, Tanzania | greenenergyaccessfoundation@gmail.com | +255 622 303 897',
            meta_style,
        ),
    ]

    if logo_path.exists():
        logo_img = Image(str(logo_path), width=2.1 * cm, height=2.1 * cm)
        header_table = Table(
            [[logo_img, header_text]],
            colWidths=[2.5 * cm, 14.9 * cm],
        )
        header_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
            ('TOPPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ]))
        elements.append(header_table)
    else:
        elements.extend(header_text)

    elements.append(Spacer(1, 6))
    elements.append(HRFlowable(width='100%', thickness=2, color=SOLAR_YELLOW))
    elements.append(Spacer(1, 6))

    # Report metadata
    generated_at = timezone.localtime(timezone.now()).strftime('%Y-%m-%d %H:%M %Z')
    date_range_text = 'All Dates'
    if date_from and date_to:
        date_range_text = f'{date_from} to {date_to}'
    elif date_from:
        date_range_text = f'From {date_from}'
    elif date_to:
        date_range_text = f'Up to {date_to}'

    elements.append(Paragraph(title, report_title_style))
    elements.append(
        Paragraph(
            f'<b>Generated:</b> {generated_at} &nbsp;&nbsp;|&nbsp;&nbsp; '
            f'<b>Date Filter:</b> {date_range_text} &nbsp;&nbsp;|&nbsp;&nbsp; '
            f'<b>Generated By:</b> {generated_by}',
            meta_style,
        )
    )
    elements.append(Spacer(1, 10))

    # Summary Statistics Table
    if summary_rows:
        elements.append(Paragraph('Summary Statistics', section_heading_style))
        data = [[
            Paragraph('Metric', header_cell_style),
            Paragraph('Count / Value', header_cell_style),
        ]]
        for label, value in summary_rows:
            data.append([Paragraph(str(label), cell_style), Paragraph(str(value), cell_style)])

        table = Table(data, colWidths=[12.4 * cm, 5.0 * cm], repeatRows=1)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), FOREST_DARK),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FOREST_LIGHT]),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('LEFTPADDING', (0, 0), (-1, -1), 7),
            ('RIGHTPADDING', (0, 0), (-1, -1), 7),
        ]))
        elements.append(table)
        elements.append(Spacer(1, 10))

    # Detailed Record Sections
    for sec in (sections or []):
        elements.append(Paragraph(sec['heading'], section_heading_style))
        headers = sec.get('headers', [])
        rows = sec.get('rows', [])
        if not rows:
            elements.append(Paragraph('No records found for the selected criteria.', meta_style))
            elements.append(Spacer(1, 6))
            continue

        table_data = [[Paragraph(str(h), header_cell_style) for h in headers]]
        for r in rows:
            table_data.append([Paragraph(str(c if c is not None else '-'), cell_style) for c in r])

        col_count = len(headers)
        total_width = 17.4 * cm
        col_widths = sec.get('col_widths') or [total_width / col_count] * col_count

        t = Table(table_data, colWidths=col_widths, repeatRows=1)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), FOREST_MID),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, FOREST_LIGHT]),
            ('GRID', (0, 0), (-1, -1), 0.4, BORDER_COLOR),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING', (0, 0), (-1, -1), 5),
            ('RIGHTPADDING', (0, 0), (-1, -1), 5),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 8))

    doc.build(elements, onFirstPage=_draw_footer, onLaterPages=_draw_footer)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
