using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DroosOnline.API.Entities
{
    public class Course
    {
        [Required]
        [Key]
        public int Id { get; set; }

        
        [MaxLength(150)]
        public string Title { get; set; }

        public string Description { get; set; }

        public string? ThumbnailUrl { get; set; }
        public int TeacherId { get; set; }  

        [ForeignKey("TeacherId")]
        public User Teacher { get; set; }

        
        [Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }



        public ICollection<Enrollment> Enrollments { get; set; }
        public virtual ICollection<Lesson> Lessons { get; set; }
        public ICollection<CourseRating> Ratings { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsPublished { get; set; }
    }
}
