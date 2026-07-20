



using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DroosOnline.API.Entities
{
    public class Lesson
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int CourseId { get; set; }

        [Required]
        [MaxLength(200)]
        public string? Title { get; set; }

        public string? Description { get; set; }

        public int LessonOrder { get; set; }

        public string? LessonType { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;



        public virtual Course? Course { get; set; }



        public virtual ICollection<LessonResource> LessonResources { get; set; } = new List<LessonResource>();
        public virtual ICollection<RecordedLesson> RecordedLessons { get; set; } = new List<RecordedLesson>();

        public virtual ICollection<LiveSession> LiveSessions { get; set; } = new List<LiveSession>();

        public virtual ICollection<Quiz> Quizzes { get; set; } = new List<Quiz>();

        public virtual ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
    }
}