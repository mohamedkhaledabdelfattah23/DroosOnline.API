namespace DroosOnline.API.Entities
{
    public class QuizQuestion
    {
        public int Id { get; set; }

        public int QuizId { get; set; }

        public string QuestionText { get; set; }

        public Quiz? Quiz { get; set; }

        public ICollection<QuizAnswer>? Answers { get; set; }
    }
}
