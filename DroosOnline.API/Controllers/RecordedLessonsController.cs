using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DroosOnline.API.Controllers
{


    [Route("api/[controller]")]
    [ApiController]
    public class RecordedLessonsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public RecordedLessonsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Teacher")]
        [HttpPost("upload-video/{lessonId}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadVideo(int lessonId,  IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

            var uploadsFolder = Path.Combine(
                Directory.GetCurrentDirectory(), "wwwroot", "videos"
            );
            Directory.CreateDirectory(uploadsFolder);

            var extension = Path.GetExtension(file.FileName).ToLower();
            var fileName = $"lesson_{lessonId}_{Guid.NewGuid()}{extension}";
            var fullPath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
                await file.CopyToAsync(stream);

            var existing = await _context.RecordedLessons
                .FirstOrDefaultAsync(r => r.LessonId == lessonId);

            if (existing != null)
            {
                existing.VideoUrl = $"/videos/{fileName}";
            }
            else
            {
                _context.RecordedLessons.Add(new RecordedLesson
                {
                    LessonId = lessonId,
                    VideoUrl = $"/videos/{fileName}",
                    Duration = 0
                });
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                videoUrl = $"/videos/{fileName}",
                message = "Video uploaded successfully"
            });
        }





        [Authorize(Roles = "Teacher")]
        [HttpPost]
        public async Task<IActionResult> CreateRecordedLesson([FromBody] CreateRecordedLessonDto dto)
        {
            if (dto == null)
                return BadRequest("Invalid data");

            var existing = await _context.RecordedLessons
                .FirstOrDefaultAsync(r => r.LessonId == dto.LessonId);

            if (existing != null)
            {
                existing.VideoUrl = dto.VideoUrl;
                existing.Duration = dto.Duration;
            }
            else
            {
                _context.RecordedLessons.Add(new RecordedLesson
                {
                    LessonId = dto.LessonId,
                    VideoUrl = dto.VideoUrl,
                    Duration = dto.Duration
                });
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Video URL saved successfully",
                videoUrl = dto.VideoUrl
            });
        }





        [HttpGet("{lessonId}")]
        [Authorize(Roles = "Student,Teacher")]
        public async Task<IActionResult> GetRecordedLesson(int lessonId)
        {

            var lesson = await _context.RecordedLessons
                .FirstOrDefaultAsync(l => l.LessonId == lessonId);

            if (lesson == null)
                return NotFound();


            return Ok(lesson);

        }

    }

}