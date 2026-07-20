namespace DroosOnline.API.Entities
{
    public class QuizAttempt
    {

        public int Id { get; set; }

        public int QuizId { get; set; }

        public int StudentId { get; set; }

        public int Score { get; set; }
        public int TotalQuestions { get; set; }

        public DateTime AttemptDate { get; set; }

        public Quiz? Quiz { get; set; }
    }
}
