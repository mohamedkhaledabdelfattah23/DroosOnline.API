namespace DroosOnline.API.Entities
{
    public class CourseRating
    {

        public int Id { get; set; }
        public int CourseId { get; set; }
        public Course Course { get; set; }
        public int StudentId { get; set; }
        public User Student { get; set; }
        public int Rating { get; set; } 
        public string Review { get; set; }
    }
}
