using DroosOnline.API.Data;
using DroosOnline.API.DTOs;
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace DroosOnline.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AssignmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AssignmentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Student")]
        [HttpPost("submit-assignment/{assignmentId}")]
        public async Task<IActionResult> SubmitAssignment(
            int assignmentId,
            IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

            var studentIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (studentIdClaim == null)
                return Unauthorized();

            int studentId = int.Parse(studentIdClaim);

            var folderPath = Path.Combine("wwwroot", "submissions");

            if (!Directory.Exists(folderPath))
                Directory.CreateDirectory(folderPath);

            var filePath = Path.Combine(folderPath, file.FileName);

            using (var stream =
                   new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var submission = new AssignmentSubmission
            {
                AssignmentId = assignmentId,
                StudentId = studentId,
                FilePath = filePath,
                SubmittedAt = DateTime.UtcNow
            };

            _context.AssignmentSubmissions.Add(submission);

            await _context.SaveChangesAsync();

            return Ok("Assignment submitted successfully");
        }


        [HttpGet("lesson/{lessonId}")]
        [Authorize]
        public async Task<IActionResult> GetLessonAssignments(int lessonId)
        {
            var assignments = await _context.Assignments
                .Where(a => a.LessonId == lessonId)
                .Select(a => new {
                    a.Id,
                    a.Title,
                    a.Description,
                    a.DueDate
                })
                .ToListAsync();

            return Ok(assignments);
        }







        [HttpPost]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> CreateAssignment([FromBody] CreateAssignmentDto dto)
        {
            var assignment = new Assignment
            {
                Title = dto.Title,
                Description = dto.Description,
                DueDate = dto.DueDate,
                LessonId = dto.LessonId,
            };
            _context.Assignments.Add(assignment);
            await _context.SaveChangesAsync();
            return Ok(new { id = assignment.Id, message = "Assignment created" });
        }



    }
}