using System.Globalization;
using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Api.Demo.Spend;

public static class DemoSpendKey
{
    /// <summary>One row per day, partitioned by month.</summary>
    public static CounterKey Of(DateOnly day) => new(
        day.ToString("yyyy-MM", CultureInfo.InvariantCulture), day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
}
