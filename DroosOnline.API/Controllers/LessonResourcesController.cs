using DocumentFormat.OpenXml.Bibliography;
using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LessonResourcesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LessonResourcesController(ApplicationDbContext context)
        {
            _context = context;
        }


        
        [HttpPost]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<IActionResult> CreateResource(CreateLessonResourceDto dto)
        {
            var resource = new LessonResource
            {
                LessonId = dto.LessonId,
                FileName = dto.FileName,
                FilePath = dto.FilePath,
                UploadedAt = DateTime.Now
            };

            _context.LessonResources.Add(resource);

            await _context.SaveChangesAsync();

            return Ok(resource);
        }


       
        [HttpGet("lesson/{lessonId}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetResourcesByLesson(int lessonId)
        {
            var studentId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier).Value
            );

            var lesson = await _context.Lessons
                .FirstOrDefaultAsync(l => l.Id == lessonId);

            if (lesson == null)
                return NotFound();

            var isEnrolled = await _context.Enrollments.AnyAsync(e =>
                e.StudentId == studentId &&
                e.CourseId == lesson.CourseId
            );

            if (!isEnrolled)
                return Forbid();

            var resources = await _context.LessonResources
                .Where(r => r.LessonId == lessonId)
                .ToListAsync();

            return Ok(resources);
        }


        [HttpPost("upload-resource/{lessonId}")]
        [Authorize(Roles = "Teacher")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadResource(int lessonId, IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

            var uploadsFolder = Path.Combine(
                Directory.GetCurrentDirectory(), "wwwroot", "resources"
            );
            Directory.CreateDirectory(uploadsFolder);

            
            var fileName = $"{Guid.NewGuid()}_{file.FileName}";
            var fullPath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
                await file.CopyToAsync(stream);

            var resource = new LessonResource
            {
                LessonId = lessonId,
                FileName = file.FileName,           
                FilePath = $"/resources/{fileName}", 
                UploadedAt = DateTime.Now
            };

            _context.LessonResources.Add(resource);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Resource uploaded successfully",
                fileName = resource.FileName,
                filePath = resource.FilePath
            });
        }



        [Authorize(Roles = "Teacher")]
        [HttpDelete("{resourceId}")]
        public async Task<IActionResult> DeleteResource(int resourceId)
        {
            var resource = await _context.LessonResources.FindAsync(resourceId);
            if (resource == null) return NotFound();

          
            var fullPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                resource.FilePath?.TrimStart('/') ?? ""
            );
            if (System.IO.File.Exists(fullPath))
                System.IO.File.Delete(fullPath);

            _context.LessonResources.Remove(resource);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Resource deleted successfully" });
        }









    }
}