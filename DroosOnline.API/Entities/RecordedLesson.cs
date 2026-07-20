namespace DroosOnline.API.Entities
{
    public class RecordedLesson
    {



        public int Id { get; set; }

        public int LessonId { get; set; }

        public string? VideoUrl { get; set; }

        public int Duration { get; set; }

        public Lesson? Lesson { get; set; }



    }
}
