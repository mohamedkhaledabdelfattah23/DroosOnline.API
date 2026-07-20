using DroosOnline.API.Data; 
using DroosOnline.API.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Security.Claims;

namespace DroosOnline.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StudentsController : ControllerBase 
    {
        private readonly ApplicationDbContext _context;

        public StudentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Student")]
        [HttpGet("my-courses")]
        public async Task<IActionResult> GetMyCourses()
        {
            
            var studentIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(studentIdClaim))
                return Unauthorized("User ID not found in token.");

            if (!int.TryParse(studentIdClaim, out int studentId))
                return BadRequest("Invalid User ID format.");

           
            var courses = await _context.Enrollments
                .Where(e => e.StudentId == studentId)
                .Select(e => new
                {
                    e.Course.Id,
                    e.Course.Title,
                    e.Course.Description,
                    e.Course.Price,
                    e.Course.IsPublished,
                    TeacherName = e.Course.Teacher.FullName
                })
                .ToListAsync();

            return Ok(courses);
        }
    }
}