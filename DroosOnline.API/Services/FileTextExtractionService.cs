using Microsoft.AspNetCore.Hosting;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Presentation;
using DocumentFormat.OpenXml.Wordprocessing;
using UglyToad.PdfPig;

public class FileTextExtractionService
{
    private readonly IWebHostEnvironment _env;

    public FileTextExtractionService(IWebHostEnvironment env)
    {
        _env = env;
    }

    public string ExtractText(string filePath)
    {
        filePath = filePath.TrimStart('/');

        var fullPath = Path.Combine(_env.WebRootPath, filePath);

        Console.WriteLine("Looking for file at: " + fullPath);

        if (!File.Exists(fullPath))
        {
            throw new Exception("File not found: " + fullPath);
        }

        var extension = Path.GetExtension(fullPath).ToLower();

        switch (extension)
        {
            case ".pdf":
                return ExtractPdfText(fullPath);

            case ".docx":
                return ExtractWordText(fullPath);

            case ".pptx":
                return ExtractPowerPointText(fullPath);

            default:
                throw new Exception("Unsupported file type");
        }
    }

    private string ExtractPdfText(string path)
    {
        using (var document = PdfDocument.Open(path))
        {
            string text = "";

            foreach (var page in document.GetPages())
            {
                text += page.Text;
            }

            return text;
        }
    }
    private string ExtractWordText(string path)
    {
        using (WordprocessingDocument doc = WordprocessingDocument.Open(path, false))
        {
            var body = doc.MainDocumentPart.Document.Body;

            return body.InnerText;
        }
    }

    private string ExtractPowerPointText(string path)
    {
        string text = "";

        using (PresentationDocument presentation =
               PresentationDocument.Open(path, false))
        {
            var slides = presentation.PresentationPart.SlideParts;

            foreach (var slide in slides)
            {
                var texts = slide.Slide.Descendants<DocumentFormat.OpenXml.Drawing.Text>();

                foreach (var item in texts)
                {
                    text += item.Text + " ";
                }
            }
        }

        return text;
    }
}