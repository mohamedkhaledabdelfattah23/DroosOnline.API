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
    public class CoursesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CoursesController(ApplicationDbContext context)
        {
            _context = context;
        }




        [Authorize]
        [HttpGet("{courseId}/full-content")]
        public async Task<IActionResult> GetCourseFullContent(int courseId)
        {
            var course = await _context.Courses
                .Where(c => c.Id == courseId)
                .Select(c => new
                {
                    c.Id,
                    c.Title,
                    c.Description,
                    c.Price,
                    c.ThumbnailUrl,
                    c.IsPublished
                })
                .FirstOrDefaultAsync();

            if (course == null)
                return NotFound("Course not found");


            var lessons = await _context.Lessons
                .Where(l => l.CourseId == courseId)
                .Select(l => new
                {
                    l.Id,
                    l.Title,
                    l.Description,
                    l.LessonType,
                    LessonOrder = l.LessonOrder,

                    RecordedLessons = _context.RecordedLessons
                        .Where(r => r.LessonId == l.Id)
                        .Select(r => new
                        {
                            r.Id,
                            r.VideoUrl,
                            r.Duration
                        })
                        .ToList(),

                    LiveSessions = _context.LiveSessions
                        .Where(ls => ls.LessonId == l.Id)
                        .Select(ls => new
                        {
                            ls.Id,
                            ls.StartTime,
                            ls.EndTime,
                            ls.MeetingUrl
                        })
                        .ToList(),

                    Resources = _context.LessonResources
                        .Where(res => res.LessonId == l.Id)
                        .Select(res => new
                        {
                            res.Id,
                            res.FileName,
                            res.FilePath
                        })
                        .ToList(),

                    Quizzes = _context.Quizzes
                        .Where(q => q.LessonId == l.Id)
                        .Select(q => new
                        {
                            q.Id,
                            q.Title,
                            q.CreatedAt
                        })
                        .ToList(),

                    Assignments = _context.Assignments
                        .Where(a => a.LessonId == l.Id)
                        .Select(a => new
                        {
                            a.Id,
                            a.Title,
                            a.Description,
                            a.DueDate
                        })
                        .ToList()

                })
                .ToListAsync();


            return Ok(new
            {
                course,
                lessons
            });
        }


        [Authorize(Roles = "Teacher")]
        [HttpPost("Teacher/createCourse")]
        public async Task<IActionResult> CreateCourse([FromBody] CreateCourseDto dto)
        {
            var teacherId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier).Value
            );

            var course = new Course
            {
                Title = dto.Title,
                Description = dto.Description,
                Price = dto.Price,
                IsPublished = dto.IsPublished,
                TeacherId = teacherId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                id = course.Id,
                title = course.Title,
                message = "Course created successfully"
            });
        }


        [Authorize(Roles = "Teacher")]
        [HttpGet("Teacher/my-courses")]
        public async Task<IActionResult> GetTeacherCourses()
        {
            var instructorIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (instructorIdClaim == null)
                return Unauthorized();

            int instructorId = int.Parse(instructorIdClaim);

            var courses = await _context.Courses
                    .Where(c => c.TeacherId == instructorId)
                    .Select(c => new
                    {
                        c.Id,
                        c.Title,
                        c.Description,
                        c.Price,
                        c.IsPublished,
                        c.ThumbnailUrl,
                        LessonsCount = _context.Lessons.Count(l => l.CourseId == c.Id),
                        StudentsCount = c.Enrollments.Count(),

                        Lessons = _context.Lessons
                            .Where(l => l.CourseId == c.Id)
                            .OrderBy(l => l.LessonOrder)
                            .Select(l => new { l.Id, l.Title, l.LessonOrder, l.LessonType })
                            .ToArray()
                    })
                    .ToListAsync();

            return Ok(courses);
        }







        [Authorize(Roles = "Teacher")]
        [HttpGet("Teacher/course/{courseId}/students")]
        public async Task<IActionResult> GetCourseStudents(int courseId)
        {
            var instructorIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (instructorIdClaim == null)
                return Unauthorized();

            int instructorId = int.Parse(instructorIdClaim);

            
            var course = await _context.Courses
                .FirstOrDefaultAsync(c => c.Id == courseId && c.TeacherId == instructorId);

            if (course == null)
                return NotFound("Course not found or not owned by instructor");

            var students = await _context.Enrollments
                .Where(e => e.CourseId == courseId)
                .Join(_context.Users,
                      e => e.StudentId,
                      u => u.Id,
                      (e, u) => new
                      {
                          u.Id,
                          u.FullName,
                          u.Email,
                          e.EnrolledAt
                      })
                .ToListAsync();

            return Ok(students);
        }






        [Authorize(Roles = "Teacher")]
        [HttpPost("{courseId}/upload-thumbnail")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadThumbnail(int courseId, IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

           
            var allowedTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp" };
            if (!allowedTypes.Contains(file.ContentType.ToLower()))
                return BadRequest("Only image files are allowed");

            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) return NotFound();

            var uploadsFolder = Path.Combine(
                Directory.GetCurrentDirectory(), "wwwroot", "uploads"
            );
            Directory.CreateDirectory(uploadsFolder);

            var fileName = $"course_{courseId}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
                await file.CopyToAsync(stream);

            course.ThumbnailUrl = $"/uploads/{fileName}";
            await _context.SaveChangesAsync();

            return Ok(new { thumbnailUrl = course.ThumbnailUrl });

        }









        [Authorize(Roles = "Student")]
        [HttpGet("students/progress/{courseId}")]
        public async Task<IActionResult> GetStudentProgress(int courseId)
        {
            var studentIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (studentIdClaim == null)
                return Unauthorized();

            int studentId = int.Parse(studentIdClaim);

            var progress = await _context.ProgressTracking
                .Where(p => p.StudentId == studentId)
                .Join(_context.Lessons,
                      p => p.LessonId,
                      l => l.Id,
                      (p, l) => new
                      {
                          l.Id,
                          l.Title,
                          p.IsCompleted,
                          p.LastAccessed
                      })
                .Where(x => _context.Lessons
                    .Where(l => l.CourseId == courseId)
                    .Select(l => l.Id)
                    .Contains(x.Id))
                .ToListAsync();

            return Ok(progress);
        }










        [Authorize(Roles = "Student")]
        [HttpPost("students/complete-lesson/{lessonId}")]
        public async Task<IActionResult> CompleteLesson(int lessonId)
        {
            var studentIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (studentIdClaim == null)
                return Unauthorized();

            int studentId = int.Parse(studentIdClaim);

            var progress = await _context.ProgressTracking
                .FirstOrDefaultAsync(p =>
                    p.StudentId == studentId &&
                    p.LessonId == lessonId);

            if (progress == null)
            {
                progress = new ProgressTracking
                {
                    StudentId = studentId,
                    LessonId = lessonId,
                    IsCompleted = true,
                    LastAccessed = DateTime.UtcNow
                };

                _context.ProgressTracking.Add(progress);
            }
            else
            {
                progress.IsCompleted = true;
                progress.LastAccessed = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Lesson marked as completed" });
        }






        #region Courses
        [HttpGet("public-catalog")]
        public async Task<IActionResult> GetAllPublicCourses()
        {
            var courses = await _context.Courses
                .Where(c => c.IsPublished) 
                .Select(c => new
                {
                    c.Id,
                    c.Title,
                    c.Description,
                    c.Price,
                    c.ThumbnailUrl,
                    TeacherName = _context.Users
                        .Where(u => u.Id == c.TeacherId)
                        .Select(u => u.FullName)
                        .FirstOrDefault(),
                    LessonsCount = _context.Lessons.Count(l => l.CourseId == c.Id)
                })
                .ToListAsync();

            return Ok(courses);
        }

      
        [Authorize(Roles = "Student")]
        [HttpPost("enroll/{courseId}")]
        public async Task<IActionResult> EnrollInCourse(int courseId)
        {
            var studentIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (studentIdClaim == null) return Unauthorized();

            int studentId = int.Parse(studentIdClaim);

            
            var courseExists = await _context.Courses.AnyAsync(c => c.Id == courseId && c.IsPublished);
            if (!courseExists) return NotFound("Course not found or not available");

            
            var alreadyEnrolled = await _context.Enrollments
                .AnyAsync(e => e.StudentId == studentId && e.CourseId == courseId);

            if (alreadyEnrolled) return BadRequest("You are already enrolled in this course");

            var enrollment = new Enrollment
            {
                StudentId = studentId,
                CourseId = courseId,
                EnrolledAt = DateTime.UtcNow
            };

            _context.Enrollments.Add(enrollment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Enrolled successfully" });
        }
        #endregion








    }
}

