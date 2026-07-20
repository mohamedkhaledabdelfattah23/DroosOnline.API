namespace DroosOnline.API.Entities
{
    public class Quiz
    {
        public int Id { get; set; }

        public int LessonId { get; set; }

        public string Title { get; set; }

        public DateTime CreatedAt { get; set; }

        public Lesson? Lesson { get; set; }

    }
}
