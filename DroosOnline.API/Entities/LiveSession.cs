namespace DroosOnline.API.Entities
{
    public class LiveSession
    {

        public int Id { get; set; }
        public int LessonId { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string? MeetingUrl { get; set; } 

      
        public Lesson Lesson { get; set; }
    }
}
