using System;
using System.Collections.Generic;

namespace DroosOnline.API.Entities;

public partial class StudentAnswer
{
    public int Id { get; set; }

    public int AttemptId { get; set; }

    public int QuestionId { get; set; }

    public int SelectedAnswerId { get; set; }

    public bool IsCorrect { get; set; }
    public QuizAttempt Attempt { get; set; }
}
